import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";

export default function EarningsCalculator() {
  const [salesTarget, setSalesTarget] = useState([25]);
  const [monthlyEarnings, setMonthlyEarnings] = useState(0);
  const [yearlyEarnings, setYearlyEarnings] = useState(0);
  const [currentLevel, setCurrentLevel] = useState("Silver");
  const [commissionRate, setCommissionRate] = useState(15);
  const [progressToNext, setProgressToNext] = useState(45);
  const [salesNeeded, setSalesNeeded] = useState(15);

  useEffect(() => {
    const sales = salesTarget[0];
    
    // Determine level and commission rate
    let level = "Bronze";
    let rate = 12;
    let progress = 0;
    let needed = 0;
    
    if (sales >= 50) {
      level = "Platinum";
      rate = 22;
      progress = 100;
      needed = 0;
    } else if (sales >= 26) {
      level = "Gold";
      rate = 18;
      progress = Math.min(((sales - 26) / (50 - 26)) * 100, 100);
      needed = 50 - sales + 1;
    } else if (sales >= 11) {
      level = "Silver";
      rate = 15;
      progress = Math.min(((sales - 11) / (26 - 11)) * 100, 100);
      needed = 26 - sales + 1;
    } else {
      level = "Bronze";
      rate = 12;
      progress = Math.min((sales / 11) * 100, 100);
      needed = 11 - sales;
    }
    
    const avgProductPrice = 100; // Average product price
    const monthly = sales * avgProductPrice * (rate / 100);
    const yearly = monthly * 12;
    
    setCurrentLevel(level);
    setCommissionRate(rate);
    setMonthlyEarnings(monthly);
    setYearlyEarnings(yearly);
    setProgressToNext(progress);
    setSalesNeeded(needed);
  }, [salesTarget]);

  return (
    <Card className="bg-card border border-border shadow-lg" data-testid="earnings-calculator">
      <CardHeader>
        <CardTitle className="text-center font-serif text-2xl">Earnings Calculator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Monthly Sales Target</label>
          <Slider
            value={salesTarget}
            onValueChange={setSalesTarget}
            max={100}
            min={10}
            step={1}
            className="w-full"
            data-testid="slider-sales-target"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>10 sales</span>
            <span className="font-medium" data-testid="text-sales-value">{salesTarget[0]} sales</span>
            <span>100 sales</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary" data-testid="text-monthly-earnings">
              ${monthlyEarnings.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">Monthly Earnings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary" data-testid="text-yearly-earnings">
              ${yearlyEarnings.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">Yearly Potential</div>
          </div>
        </div>

        <div className="bg-accent/50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Current Level</span>
            <span className="text-sm font-bold text-primary" data-testid="text-current-level">
              {currentLevel} ({commissionRate}%)
            </span>
          </div>
          <Progress value={progressToNext} className="mb-2" />
          <div className="text-xs text-muted-foreground" data-testid="text-progress-info">
            {salesNeeded > 0 && currentLevel !== "Platinum" 
              ? `${salesNeeded} more sales to reach ${
                  currentLevel === "Bronze" ? "Silver (15%)" :
                  currentLevel === "Silver" ? "Gold (18%)" :
                  "Platinum (22%)"
                }`
              : "Maximum level reached!"
            }
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
