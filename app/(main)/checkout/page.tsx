"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils";
import { MapPin, CreditCard, Coins } from "lucide-react";
import toast from "react-hot-toast";
import { AddressForm } from "@/components/checkout/address-form";
import { PaymentMethod } from "@/components/checkout/payment-method";

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [pointsToUse, setPointsToUse] = useState(0);
  const [availablePoints, setAvailablePoints] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session) {
      router.push("/auth/login?redirect=/checkout");
      return;
    }
    fetchCart();
    fetchAddresses();
    fetchPoints();
  }, [session]);

  const fetchCart = async () => {
    try {
      const response = await fetch("/api/cart");
      if (response.ok) {
        const data = await response.json();
        setCartItems(data.items || []);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await fetch("/api/user/addresses");
      if (response.ok) {
        const data = await response.json();
        setAddresses(data.addresses || []);
        const defaultAddress = data.addresses.find((a: any) => a.isDefault);
        if (defaultAddress) {
          setSelectedAddress(defaultAddress.id);
        }
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
    }
  };

  const fetchPoints = async () => {
    try {
      const response = await fetch("/api/user/points");
      if (response.ok) {
        const data = await response.json();
        setAvailablePoints(data.total || 0);
      }
    } catch (error) {
      console.error("Error fetching points:", error);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.book.discountPrice || item.book.price) * item.quantity,
    0
  );

  const shipping = subtotal > 50 ? 0 : 10;
  const pointsDiscount = pointsToUse * 5; // 1 point = 5 units
  const tax = (subtotal - pointsDiscount) * 0.1;
  const total = subtotal + shipping + tax - pointsDiscount;

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error("يرجى اختيار عنوان الشحن");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("السلة فارغة");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddress,
          paymentMethod,
          pointsUsed: pointsToUse,
          couponCode: couponCode || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("تم إنشاء الطلب بنجاح!");
        router.push(`/orders/${data.order.id}`);
      } else {
        throw new Error(data.error || "فشل إنشاء الطلب");
      }
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الطلب");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-12">
            <p className="text-muted-foreground mb-6">السلة فارغة</p>
            <Button asChild>
              <a href="/books">تصفح الكتب</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">إتمام الطلب</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Address Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                عنوان الشحن
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AddressForm
                addresses={addresses}
                selectedAddress={selectedAddress}
                onSelectAddress={setSelectedAddress}
                onAddressAdded={fetchAddresses}
              />
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                طريقة الدفع
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PaymentMethod
                paymentMethod={paymentMethod}
                onPaymentMethodChange={setPaymentMethod}
              />
            </CardContent>
          </Card>

          {/* Points & Coupon */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5" />
                النقاط والكوبونات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {availablePoints > 0 && (
                <div>
                  <Label>استخدام النقاط ({availablePoints} متاحة)</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      type="number"
                      min="0"
                      max={availablePoints}
                      value={pointsToUse}
                      onChange={(e) =>
                        setPointsToUse(Math.min(availablePoints, parseInt(e.target.value) || 0))
                      }
                    />
                    <Button
                      variant="outline"
                      onClick={() => setPointsToUse(availablePoints)}
                    >
                      استخدام الكل
                    </Button>
                  </div>
                  {pointsToUse > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      خصم: {formatPrice(pointsToUse * 5)}
                    </p>
                  )}
                </div>
              )}

              <div>
                <Label>كود الكوبون</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="أدخل كود الكوبون"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <Button variant="outline">تطبيق</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>ملخص الطلب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>المجموع الفرعي</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>الشحن</span>
                  <span>{shipping === 0 ? "مجاني" : formatPrice(shipping)}</span>
                </div>
                {pointsToUse > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>خصم النقاط</span>
                    <span>-{formatPrice(pointsDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>الضريبة</span>
                  <span>{formatPrice(tax)}</span>
                </div>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>الإجمالي</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
              <Button
                className="w-full"
                size="lg"
                onClick={handlePlaceOrder}
                disabled={loading || !selectedAddress}
              >
                {loading ? "جاري المعالجة..." : "إتمام الطلب"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

