import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { RoommateBalance } from '@/types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface BalanceCardProps {
  balance: RoommateBalance;
}

export function BalanceCard({ balance }: BalanceCardProps) {
  const formatAmount = (amount: number) => {
    return `₹${Math.abs(amount).toFixed(2)}`;
  };

  const getBalanceStatus = () => {
    if (balance.balance > 0.01) {
      return {
        label: 'To Receive',
        color: 'bg-success text-success-foreground',
        icon: TrendingUp,
      };
    } else if (balance.balance < -0.01) {
      return {
        label: 'To Pay',
        color: 'bg-destructive text-destructive-foreground',
        icon: TrendingDown,
      };
    } else {
      return {
        label: 'Settled',
        color: 'bg-muted text-muted-foreground',
        icon: Minus,
      };
    }
  };

  const status = getBalanceStatus();
  const StatusIcon = status.icon;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            {balance.roommate_name}
          </CardTitle>
          <Badge className={status.color}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Total Paid:</span>
          <span className="font-semibold text-green-600">{formatAmount(balance.total_paid)}</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">Total Owed:</span>
          <span className="font-semibold text-green-600">{formatAmount(balance.total_owed)}</span>
        </div>
        <div className="pt-2 border-t border-border">
          <div className="flex justify-between items-center">
            <span className="font-medium">Balance:</span>
            <span
              className={`text-lg font-bold ${balance.balance > 0.01
                  ? 'text-green-600'
                  : balance.balance < -0.01
                    ? 'text-red-600'
                    : 'text-muted-foreground'
                }`}
            >
              {balance.balance > 0.01 ? '+' : balance.balance < -0.01 ? '-' : ''}
              {formatAmount(balance.balance)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
