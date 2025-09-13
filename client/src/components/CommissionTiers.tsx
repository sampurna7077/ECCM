import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Medal, Crown, Check } from "lucide-react";

const tiers = [
  {
    name: "Bronze",
    rate: 12,
    requirement: "0-10 sales",
    icon: Medal,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    features: ["Basic training", "Email support", "Monthly reports"]
  },
  {
    name: "Silver",
    rate: 15,
    requirement: "11-25 sales",
    icon: Medal,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    features: ["Advanced training", "Priority support", "Weekly reports"]
  },
  {
    name: "Gold",
    rate: 18,
    requirement: "26-50 sales",
    icon: Medal,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
    features: ["Expert training", "1-on-1 support", "Daily reports"],
    popular: true
  },
  {
    name: "Platinum",
    rate: 22,
    requirement: "50+ sales",
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-100",
    features: ["VIP benefits", "Dedicated manager", "Real-time analytics"]
  }
];

export default function CommissionTiers() {
  return (
    <section className="py-20" data-testid="commission-tiers-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl lg:text-4xl font-bold mb-4">Commission Structure</h2>
          <p className="text-lg text-muted-foreground">Level up and earn more with our tier-based system</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {tiers.map((tier, index) => {
            const Icon = tier.icon;
            const isPopular = tier.popular;
            
            return (
              <Card 
                key={tier.name}
                className={`relative text-center ${
                  isPopular 
                    ? "border-2 border-primary transform scale-105" 
                    : "border border-border"
                }`}
                data-testid={`tier-card-${tier.name.toLowerCase()}`}
              >
                {isPopular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                    POPULAR
                  </Badge>
                )}
                
                <CardContent className="p-6">
                  <div className={`w-12 h-12 ${tier.bgColor} ${tier.color} rounded-full mx-auto mb-4 flex items-center justify-center`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  
                  <h3 className="font-bold text-lg mb-2" data-testid={`tier-name-${tier.name.toLowerCase()}`}>
                    {tier.name}
                  </h3>
                  
                  <div className="text-3xl font-bold text-primary mb-2" data-testid={`tier-rate-${tier.name.toLowerCase()}`}>
                    {tier.rate}%
                  </div>
                  
                  <div className="text-sm text-muted-foreground mb-4">Commission Rate</div>
                  
                  <div className="space-y-2 text-sm mb-6">
                    <div className="flex items-center justify-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      {tier.requirement}
                    </div>
                    {tier.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center justify-center">
                        <Check className="h-4 w-4 text-green-600 mr-2" />
                        {feature}
                      </div>
                    ))}
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    Requirement: {tier.requirement}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <div className="bg-accent/30 rounded-lg p-8 max-w-3xl mx-auto">
            <h3 className="font-bold text-xl mb-4">Level Up Benefits</h3>
            <div className="grid md:grid-cols-3 gap-6 text-sm">
              <div>
                <div className="font-medium mb-2">Higher Commissions</div>
                <p className="text-muted-foreground">Earn more with each sale as you progress through the tiers</p>
              </div>
              <div>
                <div className="font-medium mb-2">Better Support</div>
                <p className="text-muted-foreground">Get priority support and dedicated account management</p>
              </div>
              <div>
                <div className="font-medium mb-2">Exclusive Benefits</div>
                <p className="text-muted-foreground">Access to VIP features, advanced training, and bonus rewards</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
