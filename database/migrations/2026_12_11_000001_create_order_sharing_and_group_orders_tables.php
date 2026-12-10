<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_email_shares', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sent_by')->nullable()->constrained('users')->nullOnDelete();
            $table->json('recipients');
            $table->text('message')->nullable();
            $table->timestamps();

            $table->index('order_id');
        });

        Schema::create('group_orders', function (Blueprint $table) {
            $table->id();
            $table->string('token', 64)->unique();
            $table->string('host_name');
            $table->string('host_email');
            $table->string('host_phone')->nullable();
            $table->string('order_type')->default('takeaway');
            $table->string('status')->default('open');
            $table->text('message')->nullable();
            $table->foreignId('submitted_order_id')->nullable()->constrained('orders')->nullOnDelete();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('status');
        });

        Schema::create('group_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('menu_item_id')->nullable()->constrained()->nullOnDelete();
            $table->string('item_name');
            $table->decimal('unit_price', 10, 2);
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->string('participant_name');
            $table->string('participant_email')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('group_order_id');
        });

        Schema::create('group_order_invites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('group_order_id')->constrained()->cascadeOnDelete();
            $table->string('email');
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->unique(['group_order_id', 'email']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('group_order_invites');
        Schema::dropIfExists('group_order_items');
        Schema::dropIfExists('group_orders');
        Schema::dropIfExists('order_email_shares');
    }
};
