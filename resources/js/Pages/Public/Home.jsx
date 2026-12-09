import { Head } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import Hero from '../../Components/Public/Hero';
import About from '../../Components/Public/About';
import FeaturedDishes from '../../Components/Public/FeaturedDishes';
import MenuCategories from '../../Components/Public/MenuCategories';
import Gallery from '../../Components/Public/Gallery';
import WhyChooseUs from '../../Components/Public/WhyChooseUs';
import Testimonials from '../../Components/Public/Testimonials';
import Offers from '../../Components/Public/Offers';
import ReservationSection from '../../Components/Public/ReservationSection';
import ContactSection from '../../Components/Public/ContactSection';

export default function Home({
    settings = {},
    featuredDishes = [],
    categories = [],
    offers = [],
    gallery = [],
    reviews = [],
    stats = {},
}) {
    const currencySymbol = settings.currency_symbol || 'Rs';

    return (
        <PublicLayout settings={settings}>
            <Head title="Home" />

            <Hero settings={settings} />

            <About settings={settings} stats={stats} />

            <FeaturedDishes dishes={featuredDishes} currencySymbol={currencySymbol} />

            <MenuCategories categories={categories} />

            <Gallery images={gallery} />

            <WhyChooseUs />

            <Testimonials reviews={reviews} />

            <Offers offers={offers} />

            <ReservationSection />

            <ContactSection settings={settings} />
        </PublicLayout>
    );
}
