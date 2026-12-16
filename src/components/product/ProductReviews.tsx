import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Star, User } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface ProductReviewsProps {
  productName: string;
  productImages?: string[];
}

const baseReviews = [
  {
    id: 1,
    name: 'Priya S.',
    rating: 5,
    date: '2 weeks ago',
    comment: 'Absolutely beautiful quality! The energy from this product is genuinely positive. Packaging was also very thoughtful and secure.',
    verified: true,
    photoCount: 2,
  },
  {
    id: 2,
    name: 'Rahul M.',
    rating: 5,
    date: '1 month ago',
    comment: 'Authentic product with great craftsmanship. I have been using it daily for my puja and meditation. Highly recommend Ankshaastra!',
    verified: true,
    photoCount: 1,
  },
  {
    id: 3,
    name: 'Anita K.',
    rating: 4,
    date: '1 month ago',
    comment: 'Good quality product. Delivery was a bit slow but the product itself exceeded my expectations. Will order again.',
    verified: true,
    photoCount: 0,
  },
  {
    id: 4,
    name: 'Vikram D.',
    rating: 5,
    date: '2 months ago',
    comment: 'Received exactly what was shown in the photos. The finish and detailing are premium. Looks stunning on the wall of my office.',
    verified: true,
    photoCount: 2,
  },
];

const ProductReviews: React.FC<ProductReviewsProps> = ({ productName, productImages = [] }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' });

  const gallery = productImages.filter(Boolean);
  let cursor = 0;
  const sampleReviews = baseReviews.map((review) => {
    const photos: string[] = [];
    if (gallery.length) {
      for (let index = 0; index < review.photoCount; index++) {
        photos.push(gallery[cursor % gallery.length]);
        cursor++;
      }
    }
    return { ...review, photos };
  });

  useEffect(() => {
    if (!emblaApi) return;

    const updateCarouselState = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
      setScrollSnaps(emblaApi.scrollSnapList());
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    updateCarouselState();
    emblaApi.on('select', updateCarouselState);
    emblaApi.on('reInit', updateCarouselState);
    return () => {
      emblaApi.off('select', updateCarouselState);
      emblaApi.off('reInit', updateCarouselState);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi]);

  const openLightbox = (image: string) => {
    setLightboxImage(image);
    setLightboxOpen(true);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="mb-6 text-center font-display text-2xl font-bold text-foreground md:mb-8 md:text-3xl">
        Customer Reviews
      </h2>

      <div aria-label="Customer reviews" aria-roledescription="carousel" role="region">
        <div className="touch-pan-y overflow-hidden" ref={emblaRef}>
          <div className="-ml-4 flex">
            {sampleReviews.map((review, index) => (
              <div
                aria-label={`${index + 1} of ${sampleReviews.length}`}
                aria-roledescription="slide"
                className="min-w-0 flex-[0_0_100%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333333%]"
                key={review.id}
                role="group"
              >
                <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-soft">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-5 w-5 text-primary" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">{review.name}</span>
                          {review.verified && (
                            <span className="rounded-full bg-sage/10 px-2 py-0.5 text-xs text-sage">Verified</span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{review.date}</span>
                      </div>
                    </div>
                    <div aria-label={`${review.rating} out of 5 stars`} className="flex shrink-0 items-center gap-0.5">
                      {[...Array(5)].map((_, starIndex) => (
                        <Star
                          aria-hidden="true"
                          className={`h-4 w-4 ${starIndex < review.rating ? 'fill-gold text-gold' : 'text-muted-foreground'}`}
                          key={starIndex}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>

                  {review.photos.length > 0 && (
                    <div className="flex gap-2">
                      {review.photos.map((photo, photoIndex) => (
                        <button
                          aria-label={`Open ${productName} review photo ${photoIndex + 1}`}
                          className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-border transition-colors hover:border-primary"
                          key={`${review.id}-${photoIndex}`}
                          onClick={() => openLightbox(photo)}
                          type="button"
                        >
                          <img src={photo} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1">
          <button
            aria-label="Previous reviews"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!canScrollPrev}
            onClick={scrollPrev}
            type="button"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex items-center justify-center">
            {scrollSnaps.map((_, index) => (
              <button
                aria-current={index === selectedIndex ? 'true' : undefined}
                aria-label={`Go to review slide ${index + 1}`}
                className="flex h-11 w-11 items-center justify-center"
                key={index}
                onClick={() => scrollTo(index)}
                type="button"
              >
                <span
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === selectedIndex ? 'w-6 bg-primary' : 'w-2 bg-muted-foreground/30'
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            aria-label="Next reviews"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!canScrollNext}
            onClick={scrollNext}
            type="button"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-lg bg-background/95 p-2 backdrop-blur-md">
          <DialogTitle className="sr-only">{productName} review photo</DialogTitle>
          <img src={lightboxImage} alt={`${productName} review`} className="h-auto w-full rounded-lg" />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductReviews;
