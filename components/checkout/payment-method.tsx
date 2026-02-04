"use client";

import {
  CreditCard,
  Wallet,
} from 'lucide-react';

import {
  Card,
  CardContent,
} from '@/components/ui/card';

interface PaymentMethodProps {
  paymentMethod: string;
  onPaymentMethodChange: (method: string) => void;
}

export function PaymentMethod({
  paymentMethod,
  onPaymentMethodChange,
}: PaymentMethodProps) {
  const methods = [
    {
      id: "card",
      name: "بطاقة ائتمانية",
      icon: CreditCard,
      description: "Visa, Mastercard, etc.",
    },
    {
      id: "cod",
      name: "الدفع عند الاستلام",
      icon: Wallet,
      description: "ادفع عند استلام الطلب",
    },
  ];

  return (
    <div className="space-y-3">
      {methods.map((method) => {
        const Icon = method.icon;
        return (
          <Card
            key={method.id}
            className={`cursor-pointer transition-colors ${
              paymentMethod === method.id ? "border-primary" : ""
            }`}
            onClick={() => onPaymentMethodChange(method.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                <div className="flex-1">
                  <h4 className="font-semibold">{method.name}</h4>
                  <p className="text-sm text-muted-foreground">{method.description}</p>
                </div>
                <input
                  type="radio"
                  checked={paymentMethod === method.id}
                  onChange={() => onPaymentMethodChange(method.id)}
                  className="h-4 w-4"
                  aria-label={method.name}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

