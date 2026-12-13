import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { FileText } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PageHero from '@/components/layout/PageHero';
import SEO from '@/components/SEO';
import NotFound from './NotFound';
import { fetchShopPolicy, getPolicyPage } from '@/lib/shopify-policies';

const ShopifyPolicy: React.FC = () => {
  const { slug } = useParams();
  const page = getPolicyPage(slug);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['shopify-policy', slug],
    queryFn: () => fetchShopPolicy(page!.slug),
    enabled: !!page,
    staleTime: 10 * 60 * 1000,
  });
  if (!page) return <NotFound />;

  return (
    <div className="min-h-screen flex flex-col">
      <SEO title={page.label} description={`Ankshaastra ${page.label}.`} canonical={`/policies/${page.slug}`} />
      <Header />
      <main className="flex-1">
        <PageHero title={data?.title || page.label} icon={FileText} />
        <div className="container-custom max-w-4xl py-8 md:py-10">
          <div className="card-spiritual p-6 md:p-8">
            {isLoading && <p className="text-muted-foreground">Loading policy…</p>}
            {isError && <p className="text-destructive">We couldn't load this policy right now. Please try again shortly.</p>}
            {!isLoading && !isError && !data?.body && <p className="text-muted-foreground">This policy hasn't been published yet.</p>}
            {data?.body && (
              <div
                className="policy-body"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.body) }}
              />
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ShopifyPolicy;
