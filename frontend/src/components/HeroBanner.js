import { useState, useEffect } from 'react';

export default function HeroBanner() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const slides = [
        { title: "Discover Amazing Books", subtitle: "Find your next favorite read", image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&h=400&fit=crop" },
        { title: "Best Sellers", subtitle: "Top-rated books everyone's reading", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=400&fit=crop" },
        { title: "New Releases", subtitle: "Fresh stories just published", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1200&h=400&fit=crop" }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [slides.length]);

    return (
        <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
            {slides.map((slide, index) => (
                <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === currentSlide ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                        backgroundImage: `url(${slide.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <div className="absolute inset-0 bg-black bg-opacity-40" />
                    <div className="absolute inset-0 flex items-center justify-center text-center text-white">
                        <div className="space-y-4">
                            <h1 className="text-3xl md:text-5xl font-bold animate-fade-in">{slide.title}</h1>
                            <p className="text-lg md:text-xl animate-fade-in-delay">{slide.subtitle}</p>
                        </div>
                    </div>
                </div>
            ))}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-3 h-3 rounded-full transition-colors ${
                            index === currentSlide ? 'bg-white' : 'bg-white bg-opacity-50'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
}
