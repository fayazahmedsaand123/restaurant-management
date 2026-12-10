<?php

namespace Tests\Feature;

use App\Mail\FamilyOrderInviteMail;
use App\Mail\OrderReceiptMail;
use App\Models\GroupOrder;
use App\Models\GroupOrderItem;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderEmailShare;
use App\Models\User;
use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FamilyOrderEmailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RolePermissionSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    private function burger(): MenuItem
    {
        return MenuItem::query()->where('slug', 'signature-double-burger')->firstOrFail();
    }

    private function pizza(): MenuItem
    {
        return MenuItem::query()->where('slug', 'margherita-pizza')->firstOrFail();
    }

    private function user(string $email): User
    {
        return User::query()->where('email', $email)->firstOrFail();
    }

    private function placeOrder(): Order
    {
        $burger = $this->burger();

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'email' => 'ali@example.com',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ]);

        return Order::query()->firstOrFail();
    }

    private function startFamilyOrder(array $overrides = []): GroupOrder
    {
        $burger = $this->burger();

        $this->post(route('family-orders.store'), array_merge([
            'host_name' => 'Ayesha Khan',
            'host_email' => 'ayesha@example.com',
            'host_phone' => '+92 300 5550001',
            'order_type' => 'takeaway',
            'message' => 'Family dinner tonight!',
            'items' => [
                ['id' => $burger->id, 'quantity' => 2],
            ],
        ], $overrides))->assertRedirect();

        return GroupOrder::query()->latest('id')->firstOrFail();
    }

    public function test_order_receipt_can_be_emailed_to_family_and_friends(): void
    {
        Mail::fake();

        $order = $this->placeOrder();

        $this->from(route('order.show', $order->order_number))
            ->post(route('order.email', $order->order_number), [
                'recipients' => ['family@example.com', 'friend@example.com'],
                'message' => 'Dinner is on the way!',
            ])
            ->assertRedirect(route('order.show', $order->order_number))
            ->assertSessionHas('success');

        Mail::assertSent(OrderReceiptMail::class, 3);
        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('ali@example.com'));
        Mail::assertSent(OrderReceiptMail::class, function (OrderReceiptMail $mail) use ($order) {
            return $mail->hasTo('family@example.com')
                && str_contains($mail->render(), $order->order_number);
        });
        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('friend@example.com'));

        $share = OrderEmailShare::query()->firstOrFail();
        $this->assertSame($order->id, $share->order_id);
        $this->assertNull($share->sent_by);
        $this->assertSame(['family@example.com', 'friend@example.com'], $share->recipients);
        $this->assertSame('Dinner is on the way!', $share->message);
    }

    public function test_order_receipt_can_be_shared_with_up_to_twenty_people(): void
    {
        Mail::fake();

        $order = $this->placeOrder();
        $recipients = collect(range(1, 20))->map(fn (int $i) => "guest{$i}@example.com")->all();

        $this->post(route('order.email', $order->order_number), [
            'recipients' => $recipients,
        ])->assertSessionHas('success');

        $this->assertCount(20, OrderEmailShare::query()->firstOrFail()->recipients);
        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('guest20@example.com'));
    }

    public function test_admin_can_email_an_order_receipt_and_permissions_are_enforced(): void
    {
        Mail::fake();

        $order = $this->placeOrder();
        $admin = $this->user('admin@restaurant.test');

        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order->id))
            ->post(route('admin.orders.email', $order->id), [
                'recipients' => ['manager@example.com'],
            ])
            ->assertRedirect(route('admin.orders.show', $order->id))
            ->assertSessionHas('success');

        $this->assertSame($admin->id, OrderEmailShare::query()->firstOrFail()->sent_by);

        $this->actingAs($this->user('chef@restaurant.test'))
            ->post(route('admin.orders.email', $order->id), [
                'recipients' => ['chef@example.com'],
            ])
            ->assertForbidden();
    }

    public function test_family_order_can_be_created_from_the_cart_and_viewed(): void
    {
        $groupOrder = $this->startFamilyOrder();

        $this->assertDatabaseHas('group_orders', [
            'id' => $groupOrder->id,
            'host_email' => 'ayesha@example.com',
            'status' => GroupOrder::STATUS_OPEN,
            'order_type' => 'takeaway',
        ]);

        $this->assertDatabaseHas('group_order_items', [
            'group_order_id' => $groupOrder->id,
            'item_name' => 'Signature Double Burger',
            'quantity' => 2,
            'participant_name' => 'Ayesha Khan',
        ]);

        $this->get(route('family-orders.show', $groupOrder->token))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/FamilyOrderShow')
                ->where('groupOrder.host_name', 'Ayesha Khan')
                ->where('groupOrder.is_open', true)
                ->has('groupOrder.items', 1)
                ->has('menuItems', 15)
                ->where('totals.subtotal', 2998)
                ->where('totals.tax', 149.9)
                ->where('totals.grand_total', 3147.9));
    }

    public function test_family_order_invitations_are_emailed_and_recorded(): void
    {
        Mail::fake();

        $groupOrder = $this->startFamilyOrder();

        $this->post(route('family-orders.invite', $groupOrder->token), [
            'emails' => ['amina@example.com', 'bilal@example.com'],
            'message' => 'Add your favourite dishes!',
        ])->assertSessionHas('success');

        Mail::assertSent(FamilyOrderInviteMail::class, 2);
        Mail::assertSent(FamilyOrderInviteMail::class, function (FamilyOrderInviteMail $mail) use ($groupOrder) {
            return $mail->hasTo('amina@example.com')
                && str_contains($mail->render(), route('family-orders.show', $groupOrder->token));
        });

        $this->assertDatabaseCount('group_order_invites', 2);
        $this->assertDatabaseHas('group_order_invites', [
            'group_order_id' => $groupOrder->id,
            'email' => 'amina@example.com',
        ]);
    }

    public function test_friends_can_add_and_remove_dishes_from_a_family_order(): void
    {
        $groupOrder = $this->startFamilyOrder();
        $pizza = $this->pizza();

        $this->post(route('family-orders.items.store', $groupOrder->token), [
            'menu_item_id' => $pizza->id,
            'quantity' => 1,
            'participant_name' => 'Bilal',
            'participant_email' => 'bilal@example.com',
        ])->assertSessionHas('success');

        $this->post(route('family-orders.items.store', $groupOrder->token), [
            'menu_item_id' => $pizza->id,
            'quantity' => 2,
            'participant_name' => 'Bilal',
            'participant_email' => 'bilal@example.com',
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('group_order_items', [
            'group_order_id' => $groupOrder->id,
            'menu_item_id' => $pizza->id,
            'participant_name' => 'Bilal',
            'quantity' => 3,
            'subtotal' => 5250,
        ]);

        $this->assertDatabaseCount('group_order_items', 2);

        $item = GroupOrderItem::query()->where('participant_name', 'Bilal')->firstOrFail();

        $this->delete(route('family-orders.items.destroy', [$groupOrder->token, $item->id]))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('group_order_items', ['id' => $item->id]);
    }

    public function test_host_can_place_the_family_order_and_receipts_are_emailed_to_the_group(): void
    {
        Mail::fake();

        $groupOrder = $this->startFamilyOrder();

        $this->post(route('family-orders.invite', $groupOrder->token), [
            'emails' => ['amina@example.com'],
        ]);

        Mail::fake();

        $response = $this->post(route('family-orders.checkout', $groupOrder->token), [
            'phone' => '+92 300 5550001',
            'payment_method' => 'cash',
            'notes' => 'Please pack sauces separately.',
        ]);

        $order = Order::query()->latest('id')->firstOrFail();

        $response
            ->assertRedirect(route('order.show', $order->order_number))
            ->assertSessionHas('success');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'customer_id' => $order->customer_id,
            'order_type' => 'takeaway',
            'status' => Order::STATUS_PENDING,
            'subtotal' => 2998,
            'tax' => 149.9,
            'delivery_charge' => 0,
            'grand_total' => 3147.9,
        ]);

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'item_name' => 'Signature Double Burger',
            'quantity' => 2,
            'subtotal' => 2998,
            'notes' => 'Ordered by Ayesha Khan',
        ]);

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'amount' => 3147.9,
            'status' => 'pending',
        ]);

        $groupOrder->refresh();
        $this->assertSame(GroupOrder::STATUS_SUBMITTED, $groupOrder->status);
        $this->assertSame($order->id, $groupOrder->submitted_order_id);

        Mail::assertSent(OrderReceiptMail::class, 2);
        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('ayesha@example.com'));
        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('amina@example.com'));

        $this->assertDatabaseCount('order_email_shares', 1);
    }

    public function test_delivery_family_order_requires_an_address_and_total_includes_delivery(): void
    {
        $groupOrder = $this->startFamilyOrder(['order_type' => 'delivery']);

        $this->post(route('family-orders.checkout', $groupOrder->token), [
            'phone' => '+92 300 5550001',
            'payment_method' => 'cash',
        ])->assertSessionHasErrors('address');

        $this->post(route('family-orders.checkout', $groupOrder->token), [
            'phone' => '+92 300 5550001',
            'address' => '12 Mall Road, Lahore',
            'payment_method' => 'card',
        ])->assertRedirect();

        $order = Order::query()->firstOrFail();
        $this->assertSame('150.00', $order->delivery_charge);
        $this->assertSame('3297.90', $order->grand_total);
    }

    public function test_closed_family_orders_reject_new_items_and_invites(): void
    {
        $groupOrder = $this->startFamilyOrder();
        $groupOrder->update(['status' => GroupOrder::STATUS_SUBMITTED]);

        $this->post(route('family-orders.items.store', $groupOrder->token), [
            'menu_item_id' => $this->pizza()->id,
            'quantity' => 1,
            'participant_name' => 'Late Guest',
        ])->assertForbidden();

        $this->post(route('family-orders.invite', $groupOrder->token), [
            'emails' => ['late@example.com'],
        ])->assertForbidden();
    }

    public function test_family_order_validation_rejects_invalid_data(): void
    {
        $this->post(route('family-orders.store'), [
            'host_name' => '',
            'host_email' => 'not-an-email',
            'order_type' => 'teleport',
        ])->assertSessionHasErrors(['host_name', 'host_email', 'order_type']);

        $groupOrder = $this->startFamilyOrder();

        $this->post(route('family-orders.invite', $groupOrder->token), [
            'emails' => ['not-an-email'],
        ])->assertSessionHasErrors('emails.0');
    }
}
