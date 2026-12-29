import type { Metadata } from 'next';
import { getCategories } from '@/lib/api/categories';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { Tag } from 'lucide-react';
import type { Category } from '@/types';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse events by category: Music, Sports, Technology, Art & Culture, Food & Drink, and Community Service.',
};

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  let categories: Category[] = [];
  let failed = false;

  try {
    const res = await getCategories();
    categories = res.data.map((c) => ({
      ...c,
      eventCount: (c as unknown as { events?: { count?: number } }).events?.count ?? c.eventCount ?? 0,
    }));
  } catch {
    failed = true;
  }

  return (
    <div>
      <section className="luma-aura border-b border-border">
        <div className="page-container py-12 sm:py-14">
          <h1 className="font-heading text-[32px] font-semibold tracking-tight text-navy-900 sm:text-[40px]">
            Categories
          </h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink-muted">
            Explore upcoming gatherings organized by interest, from live music and art exhibitions to developer conferences.
          </p>
        </div>
      </section>

      <div className="page-container py-10">
        {failed ? (
          <EmptyState icon={Tag} title="Couldn't load categories" description="Please refresh the page to try again." />
        ) : categories.length === 0 ? (
          <EmptyState icon={Tag} title="No categories yet" description="Categories added from the admin console will appear here." />
        ) : (
          <ScrollReveal staggerSelector="[data-category-card]" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div key={category.id} data-category-card className="h-full">
                <CategoryCard category={category} />
              </div>
            ))}
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
