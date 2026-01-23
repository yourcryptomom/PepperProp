import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    category: "Getting Started",
    questions: [
      {
        q: "What is PepperProp?",
        a: "PepperProp is a crypto prop trading platform that allows traders to prove their skills and trade with funded accounts. Pass our challenge and you can trade with capital from $5,000 to $100,000.",
      },
      {
        q: "How do I get started?",
        a: "Simply choose a challenge plan that matches your trading style, complete the purchase, and start trading. Hit the profit target while staying within risk limits, and you'll become a funded trader.",
      },
      {
        q: "Do I need previous trading experience?",
        a: "While previous experience is helpful, it's not required. We recommend using our demo mode to practice before purchasing a challenge.",
      },
    ],
  },
  {
    category: "Challenge Rules",
    questions: [
      {
        q: "What is the profit target?",
        a: "The profit target is 8% of your starting account balance. For example, on a $25,000 account, you need to reach $27,000 in equity to pass the challenge.",
      },
      {
        q: "What is the daily loss limit?",
        a: "The daily loss limit is 5% of your equity at the start of each trading day (00:00 UTC). This resets daily and breaching it will fail your challenge.",
      },
      {
        q: "What is the total drawdown limit?",
        a: "The total drawdown is 10% from your starting balance. This is a static limit that doesn't trail with your profits. If your equity drops below 90% of your starting balance, the challenge fails.",
      },
      {
        q: "What are the minimum trading days?",
        a: "You must trade on at least 5 different calendar days. A day is counted if you execute at least one trade on that day.",
      },
    ],
  },
  {
    category: "Trading",
    questions: [
      {
        q: "What can I trade?",
        a: "You can trade major crypto pairs including BTC/USDT, ETH/USDT, SOL/USDT, XRP/USDT, and BNB/USDT among others.",
      },
      {
        q: "What leverage is allowed?",
        a: "For BTC and ETH pairs, maximum leverage is 5x. For altcoins, maximum leverage is 3x. This helps manage risk appropriately.",
      },
      {
        q: "Can I hold positions overnight?",
        a: "Yes, you can hold positions for as long as you want. There are no restrictions on holding periods.",
      },
    ],
  },
  {
    category: "Payouts & Funding",
    questions: [
      {
        q: "How do payouts work?",
        a: "Once you pass the challenge and start trading with a funded account, you can request payouts at any time. You keep 80% of the profits you generate.",
      },
      {
        q: "How fast are payouts processed?",
        a: "Payouts are typically processed within 24 hours and sent directly to your crypto wallet.",
      },
      {
        q: "Is there a minimum payout amount?",
        a: "Yes, the minimum payout amount is $100 to cover transaction costs.",
      },
    ],
  },
  {
    category: "Account & Support",
    questions: [
      {
        q: "What happens if I fail the challenge?",
        a: "If you breach any risk rule, your challenge ends. You can always purchase a new challenge and try again. Many successful traders didn't pass on their first attempt!",
      },
      {
        q: "Can I have multiple challenges?",
        a: "Yes, you can have multiple active challenges at the same time with different account sizes.",
      },
      {
        q: "How do I contact support?",
        a: "You can reach our support team through the in-app chat or by emailing support@propfi.io (demo).",
      },
    ],
  },
];

export default function FAQ() {
  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <HelpCircle className="h-3 w-3 mr-1" />
            Support
          </Badge>
          <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions about PepperProp, our challenges, and the funded trading program.
          </p>
        </div>
        
        <div className="space-y-6">
          {faqs.map((section) => (
            <Card key={section.category} data-testid={`card-faq-${section.category.toLowerCase().replace(/\s/g, '-')}`}>
              <CardHeader>
                <CardTitle>{section.category}</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {section.questions.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
