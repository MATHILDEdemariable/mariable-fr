import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BlogPost } from '@/types/blog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import PremiumHeader from '@/components/home/PremiumHeader';
import Footer from '@/components/Footer';
import SEO from '@/components/SEO';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from '@/lib/router-compat';
import { Calendar, ArrowRight, Clock, ChevronLeft } from 'lucide-react';
import InstagramHighlightsGrid from '@/components/instagram/InstagramHighlightsGrid';

type BlogAudience = 'couple' | 'pro';

const fetchPublishedBlogPosts = async (audience: BlogAudience): Promise<BlogPost[]> => {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq('status', 'published')
    .eq('audience', audience)
    .order("order_index", { ascending: true })
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Error fetching published blog posts:", error);
    throw new Error(error.message);
  }

  return data || [];
};

interface BlogPageProps {
  audience?: BlogAudience;
  /** Liste servie sous /en/conseilsmariage : interface et articles en anglais */
  englishList?: boolean;
}

const BlogPage: React.FC<BlogPageProps> = ({ audience = 'couple', englishList = false }) => {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation('blog');
  // Le toggle FR/EN du site pilote seul la langue des articles affichés
  const siteLanguage: 'fr' | 'en' = i18n.language?.startsWith('en') ? 'en' : 'fr';
  const getPostPath = (post: BlogPost) => `${(post as any).translation_of ? '/en' : ''}${basePath}/${post.slug}`;

  const isPro = audience === 'pro';
  const basePath = isPro ? '/conseils-professionnels' : '/conseilsmariage';
  const listPath = englishList ? `/en${basePath}` : basePath;
  // Libellés SEO de la liste : anglais uniquement sur l'adresse /en
  const tSeo = i18n.getFixedT(englishList ? 'en' : 'fr', 'blog');

  // /en/conseilsmariage : la page s'ouvre en anglais ; repasser en FR ramène à la liste française
  const hasBeenEnglish = React.useRef(false);
  const proLanguageInitialized = React.useRef(false);
  React.useEffect(() => {
    if (isPro) {
      const target = englishList ? 'en' : 'fr';
      if (!proLanguageInitialized.current) {
        proLanguageInitialized.current = true;
        i18n.changeLanguage(target);
      } else if (siteLanguage !== target) navigate(siteLanguage === 'en' ? `/en${basePath}` : basePath);
      return;
    }
    if (!englishList) return;
    if (siteLanguage === 'en') { hasBeenEnglish.current = true; return; }
    if (hasBeenEnglish.current) navigate(basePath);
    else i18n.changeLanguage('en');
  }, [englishList, siteLanguage, basePath, navigate, i18n, isPro]);

  const { data: posts, isLoading, error } = useQuery({
    queryKey: ['published_blog_posts', audience],
    queryFn: () => fetchPublishedBlogPosts(audience),
  });


  const proCopy = englishList ? {
    seoTitle: "Wedding planner guides & professional advice | Mariable Pro",
    seoDescription: "Guides for wedding planners and coordinators: D-Day timeline & production book, wedding planning software, marketing, Instagram and client acquisition.",
    seoKeywords: "wedding planner guides, wedding planner software, wedding production book, wedding day coordination, wedding business marketing",
    heroTitle: "Advice for wedding professionals",
    heroSubtitle: "Wedding planning, coordination, software and marketing: practical guides for wedding planners and wedding professionals.",
    schemaName: "Advice for wedding professionals - Mariable",
    back: "Back to Mariable Pro", newsletterTitle: "Grow your business with Mariable",
    newsletterText: "A professional workspace, editorial visibility and a presence among engaged couples: discover Mariable Pro and Mariable Studio.",
    discover: "Discover Mariable Pro", roadmapTitle: "One link to coordinate all your vendors",
    roadmapText: "Discover the wedding day app, its filterable D-Day timeline & production book and sharing without a vendor account.",
    roadmapCta: "Explore the wedding day app",
  } : {
    seoTitle: "Conseils & guides wedding planners | Mariable Pro",
    seoDescription: "Guides pour wedding planners et coordinatrices : timeline D-Day & production book, logiciel mariage, marketing, Instagram et acquisition de clients.",
    seoKeywords: "conseils wedding planner, logiciel wedding planner, production book mariage, coordination jour j, marketing mariage",
    heroTitle: "Conseils professionnels du mariage",
    heroSubtitle: "Organisation, coordination, logiciels et marketing : nos guides pratiques pour les wedding planners et professionnels du mariage.",
    schemaName: "Conseils professionnels du mariage - Mariable",
    back: "Retour à Mariable Pro", newsletterTitle: "Développez votre activité avec Mariable",
    newsletterText: "Référencement auprès de couples qualifiés, visibilité éditoriale et accès à la plateforme : découvrez Mariable Pro et Mariable Studio.",
    discover: "Découvrir Mariable Pro", roadmapTitle: "Un seul lien pour coordonner tous vos prestataires",
    roadmapText: "Découvrez l’application Jour-J, sa timeline D-Day & production book filtrable et son partage sans compte prestataire.",
    roadmapCta: "Voir l’appli Jour-J",
  };
  const proPath = englishList ? '/en/pro-solutions' : '/pro-solutions';
  const roadmapPath = englishList ? '/en/pro/wedding-day-timeline' : '/pro/feuille-de-route-jour-j';

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": isPro ? proCopy.schemaName : tSeo('seo.schemaName'),
    "description": isPro
      ? proCopy.seoDescription
      : tSeo('seo.description'),
    "url": `https://mariable.fr${listPath}`,
    "publisher": {
      "@type": "Organization",
      "name": "Mariable",
      "url": "https://mariable.fr"
    },
    "blogPost": posts?.filter(post => !isPro || ((post as any).language === 'en' ? 'en' : 'fr') === (englishList ? 'en' : 'fr')).map(post => ({
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.meta_description || post.title,
      "url": `https://mariable.fr${getPostPath(post)}`,
      "datePublished": post.published_at,
      "dateModified": post.updated_at,
      "author": { "@type": "Organization", "name": "Mariable" }
    })) || []
  };


  const formatDate = (dateString: string) => {
    const locale = i18n.language?.startsWith('en') ? 'en-US' : 'fr-FR';
    return new Date(dateString).toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getReadingTime = (content: string) => {
    if (!content) return 2;
    const wordsPerMinute = 200;
    const wordCount = content.split(' ').length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  const getPostLang = (post: BlogPost): 'fr' | 'en' =>
    ((post as any).language === 'en' ? 'en' : 'fr');

  const filteredPosts = (posts || []).filter(p => getPostLang(p) === (isPro ? englishList ? 'en' : 'fr' : siteLanguage));

  if (isLoading) {
    return (
      <>
        <PremiumHeader />
        <div className="min-h-screen flex items-center justify-center">
          <p>{t('loading')}</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PremiumHeader />
        <div className="min-h-screen flex items-center justify-center">
          <p>{t('error')}</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <SEO
        title={isPro ? proCopy.seoTitle : tSeo('seo.title')}
        description={isPro ? proCopy.seoDescription : tSeo('seo.description')}
        keywords={isPro ? proCopy.seoKeywords : tSeo('seo.keywords')}
        canonical={listPath}
      >
        <link rel="alternate" hrefLang="fr" href={`https://mariable.fr${basePath}`} />
        <link rel="alternate" hrefLang="en" href={`https://mariable.fr/en${basePath}`} />
        <link rel="alternate" hrefLang="x-default" href={`https://mariable.fr${basePath}`} />
        <script type="application/ld+json">
          {JSON.stringify(blogSchema)}
        </script>
      </SEO>
      {englishList && (
        <Helmet>
          <html lang="en" />
          <meta name="language" content="en" />
          <meta property="og:locale" content="en_US" />
        </Helmet>
      )}

      <PremiumHeader />

      <main className="min-h-screen bg-gradient-to-b from-white to-wedding-cream/20 page-content">
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <Button
              variant="ghost"
              onClick={() => navigate(isPro ? proPath : '/')}
              className="mb-6 hover:bg-wedding-olive/10"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              {isPro ? proCopy.back : t('hero.backHome')}
            </Button>
            <h1 className="text-4xl md:text-5xl font-serif mb-6 text-wedding-black">
              {isPro ? proCopy.heroTitle : t('hero.title')}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isPro ? proCopy.heroSubtitle : t('hero.subtitle')}
            </p>

          </div>
        </section>

        {!isPro && (
          <InstagramHighlightsGrid
            context="blog"
            eyebrow={t('instagram.eyebrow')}
            title={t('instagram.title')}
          />
        )}


        <section className="py-12 px-4">

          <div className="container mx-auto max-w-6xl">
            {posts && posts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredPosts.map(post => {
                    const postLang = getPostLang(post);
                    return (
                      <Card
                        key={post.id}
                        className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white border-wedding-olive/10"
                        onClick={() => navigate(getPostPath(post))}
                      >
                        {post.background_image_url && (
                          <div className="aspect-video overflow-hidden rounded-t-lg">
                            <img
                              src={post.background_image_url}
                              alt={post.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <CardHeader className="pb-3">
                          <div className="flex items-center gap-2 mb-2">
                            {post.featured && (
                              <Badge variant="secondary" className="bg-wedding-olive text-white">
                                {t('card.featured')}
                              </Badge>
                            )}
                            {postLang === 'en' && (
                              <Badge variant="outline" className="border-wedding-olive/30 text-wedding-olive">
                                {t('card.international')}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="font-serif text-xl text-wedding-black line-clamp-2">
                            <Link to={getPostPath(post)} onClick={(event) => event.stopPropagation()}>{post.title}</Link>
                          </CardTitle>
                          {post.subtitle && (
                            <p className="text-muted-foreground text-sm line-clamp-2">
                              {post.subtitle}
                            </p>
                          )}
                        </CardHeader>

                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDate(post.published_at || post.created_at)}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {getReadingTime(post.content || '')} {t('card.minutes')}
                              </div>
                            </div>
                          </div>

                          <Button
                            variant="outline"
                            className="w-full border-wedding-olive text-wedding-olive hover:bg-wedding-olive hover:text-white"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(getPostPath(post));
                            }}
                          >
                            {t('card.readArticle')}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {filteredPosts.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">{t('empty.noneInCategory')}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-lg text-muted-foreground">{t('empty.noPosts')}</p>
              </div>
            )}
          </div>
        </section>



        <section className="py-12 px-4 bg-wedding-olive/5">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-2xl md:text-3xl font-serif mb-6 text-wedding-black">
              {isPro ? proCopy.newsletterTitle : t('newsletter.title')}
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              {isPro
                ? proCopy.newsletterText
                : t('newsletter.subtitle')}
            </p>
            <Button
              onClick={() => navigate(isPro ? proPath : '/register')}
              className="bg-wedding-olive hover:bg-wedding-olive/90 text-white px-8 py-3"
            >
              {isPro ? proCopy.discover : t('newsletter.cta')}
            </Button>
          </div>
        </section>

        {isPro && (
          <section className="px-4 py-12 bg-white">
            <div className="container mx-auto max-w-4xl border-l-4 border-editorial-olive pl-6 md:pl-8">
              <h2 className="text-2xl md:text-3xl font-serif text-wedding-black">{proCopy.roadmapTitle}</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">{proCopy.roadmapText}</p>
              <Button onClick={() => navigate(roadmapPath)} variant="link" className="mt-3 h-auto p-0 text-editorial-olive">
                {proCopy.roadmapCta} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </section>
        )}

      </main>

      <Footer />
    </>
  );
};

export default BlogPage;
