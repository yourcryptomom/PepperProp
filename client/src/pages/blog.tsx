import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FileText, Calendar, Clock, ArrowRight } from "lucide-react";

const posts = [
  {
    id: 1,
    title: "5 Risk Management Strategies Every Crypto Trader Should Know",
    excerpt: "Learn the essential risk management techniques that will help you protect your capital and maximize your trading profits.",
    category: "Education",
    author: "Alex Chen",
    date: "Jan 15, 2024",
    readTime: "5 min read",
  },
  {
    id: 2,
    title: "Understanding Leverage in Crypto Derivatives Trading",
    excerpt: "A comprehensive guide to using leverage effectively in crypto trading, including best practices and common pitfalls to avoid.",
    category: "Guide",
    author: "Sarah Johnson",
    date: "Jan 12, 2024",
    readTime: "8 min read",
  },
  {
    id: 3,
    title: "How to Pass Your PepperProp Challenge: Tips from Funded Traders",
    excerpt: "Real advice from traders who have successfully passed the PepperProp challenge and are now trading with funded accounts.",
    category: "Success Stories",
    author: "Mike Thompson",
    date: "Jan 10, 2024",
    readTime: "6 min read",
  },
  {
    id: 4,
    title: "Technical Analysis Basics: Reading Crypto Charts Like a Pro",
    excerpt: "Master the fundamentals of technical analysis and learn how to identify trading opportunities in the crypto market.",
    category: "Education",
    author: "Emily Wong",
    date: "Jan 8, 2024",
    readTime: "10 min read",
  },
  {
    id: 5,
    title: "The Psychology of Trading: Controlling Your Emotions",
    excerpt: "Discover how to manage fear, greed, and other emotions that can impact your trading decisions and performance.",
    category: "Psychology",
    author: "David Lee",
    date: "Jan 5, 2024",
    readTime: "7 min read",
  },
  {
    id: 6,
    title: "Market Update: Bitcoin and Altcoin Outlook for 2024",
    excerpt: "Our analysts break down the current market conditions and share their outlook for the crypto market in the coming year.",
    category: "Market Analysis",
    author: "Jessica Park",
    date: "Jan 2, 2024",
    readTime: "4 min read",
  },
];

const categoryColors: Record<string, string> = {
  "Education": "bg-blue-500/10 text-blue-500",
  "Guide": "bg-green-500/10 text-green-500",
  "Success Stories": "bg-primary/10 text-primary",
  "Psychology": "bg-purple-500/10 text-purple-500",
  "Market Analysis": "bg-orange-500/10 text-orange-500",
};

export default function Blog() {
  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <FileText className="h-3 w-3 mr-1" />
            Blog
          </Badge>
          <h1 className="text-4xl font-bold mb-4">Trading Insights</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Educational content, market analysis, and success stories from our community of traders.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Card key={post.id} className="flex flex-col hover-elevate" data-testid={`card-blog-${post.id}`}>
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge 
                    variant="secondary" 
                    className={categoryColors[post.category] || ""}
                  >
                    {post.category}
                  </Badge>
                </div>
                <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {post.excerpt}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col justify-end">
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs bg-muted">
                        {post.author.split(" ").map(n => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <p className="font-medium">{post.author}</p>
                      <div className="flex items-center gap-2 text-muted-foreground text-xs">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {post.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {post.readTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button variant="outline" data-testid="button-load-more">
            Load More
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
