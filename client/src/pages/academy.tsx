import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  TrendingUp,
  Shield,
  Target,
  BarChart3,
  Zap,
  DollarSign,
} from "lucide-react";

const articles = [
  {
    id: 1,
    title: "Understanding Risk Management in Crypto Trading",
    description: "Learn the essential principles of risk management that separate profitable traders from those who blow their accounts.",
    category: "Risk Management",
    readTime: "8 min read",
    icon: Shield,
    featured: true,
  },
  {
    id: 2,
    title: "How to Pass Your Prop Trading Challenge",
    description: "A step-by-step guide to successfully completing your PepperProp challenge and getting funded.",
    category: "Getting Started",
    readTime: "12 min read",
    icon: Target,
    featured: true,
  },
  {
    id: 3,
    title: "Technical Analysis Basics for Crypto Markets",
    description: "Master candlestick patterns, support/resistance levels, and key indicators for crypto trading.",
    category: "Technical Analysis",
    readTime: "15 min read",
    icon: BarChart3,
    featured: false,
  },
  {
    id: 4,
    title: "The Psychology of Trading: Controlling Your Emotions",
    description: "Discover how to manage fear, greed, and FOMO to make better trading decisions.",
    category: "Psychology",
    readTime: "10 min read",
    icon: Zap,
    featured: false,
  },
  {
    id: 5,
    title: "Position Sizing: How Much to Risk Per Trade",
    description: "Learn the mathematical approach to determining optimal position sizes based on your account and risk tolerance.",
    category: "Risk Management",
    readTime: "7 min read",
    icon: DollarSign,
    featured: false,
  },
  {
    id: 6,
    title: "Reading Market Trends: Bull vs Bear Markets",
    description: "Understand how to identify market cycles and adapt your trading strategy accordingly.",
    category: "Market Analysis",
    readTime: "9 min read",
    icon: TrendingUp,
    featured: false,
  },
  {
    id: 7,
    title: "Leverage Trading: Benefits and Risks",
    description: "A comprehensive guide to using leverage responsibly in crypto derivatives trading.",
    category: "Trading Basics",
    readTime: "11 min read",
    icon: BarChart3,
    featured: false,
  },
  {
    id: 8,
    title: "Building a Trading Plan That Works",
    description: "Create a structured trading plan with clear entry/exit rules, risk parameters, and goals.",
    category: "Strategy",
    readTime: "14 min read",
    icon: Target,
    featured: false,
  },
];

const categories = [
  "All",
  "Getting Started",
  "Risk Management",
  "Technical Analysis",
  "Psychology",
  "Strategy",
];

export default function Academy() {
  const featuredArticles = articles.filter((a) => a.featured);
  const regularArticles = articles.filter((a) => !a.featured);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button variant="ghost" size="sm" asChild className="mb-4">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Academy</h1>
              <p className="text-muted-foreground">
                Learn trading strategies and improve your skills
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === "All" ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              data-testid={`category-${category.toLowerCase().replace(/\s/g, "-")}`}
            >
              {category}
            </Button>
          ))}
        </div>

        {featuredArticles.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-semibold mb-4">Featured Articles</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredArticles.map((article) => (
                <Card
                  key={article.id}
                  className="hover-elevate cursor-pointer"
                  data-testid={`article-${article.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <article.icon className="h-7 w-7 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{article.category}</Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {article.readTime}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold mb-2">
                          {article.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {article.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xl font-semibold mb-4">All Articles</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {regularArticles.map((article) => (
              <Card
                key={article.id}
                className="hover-elevate cursor-pointer"
                data-testid={`article-${article.id}`}
              >
                <CardContent className="p-5">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                    <article.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {article.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="font-semibold mb-2">{article.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {article.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
