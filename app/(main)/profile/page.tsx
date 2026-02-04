"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Mail, Phone, MapPin, Edit, Save, X } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import { UserOrders } from "@/components/profile/user-orders";
import { UserWishlist } from "@/components/profile/user-wishlist";
import { ReadingHistory } from "@/components/profile/reading-history";
import { PointsHistory } from "@/components/profile/points-history";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    avatar: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/auth/login");
    }
    if (session?.user) {
      setUserData({
        name: session.user.name || "",
        email: session.user.email || "",
        avatar: (session.user as any).image || "",
      });
    }
  }, [session, status]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        toast.success("تم تحديث الملف الشخصي بنجاح");
        setIsEditing(false);
        // Refresh session
        window.location.reload();
      } else {
        throw new Error("فشل التحديث");
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء التحديث");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p>جاري التحميل...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="relative">
                <div className="relative w-32 h-32 rounded-full overflow-hidden bg-muted">
                  {userData.avatar ? (
                    <Image
                      src={userData.avatar}
                      alt={userData.name || "User"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10">
                      <User className="h-16 w-16 text-primary" />
                    </div>
                  )}
                </div>
                {isEditing && (
                  <Button
                    size="icon"
                    className="absolute bottom-0 right-0 rounded-full"
                    variant="secondary"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="flex-1 text-center md:text-right space-y-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">الاسم</Label>
                      <Input
                        id="name"
                        value={userData.name}
                        onChange={(e) =>
                          setUserData({ ...userData, name: e.target.value })
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">البريد الإلكتروني</Label>
                      <Input
                        id="email"
                        type="email"
                        value={userData.email}
                        disabled
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2 justify-center md:justify-end">
                      <Button onClick={handleSave} disabled={loading}>
                        <Save className="h-4 w-4 mr-2" />
                        حفظ
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsEditing(false);
                          setUserData({
                            name: session.user?.name || "",
                            email: session.user?.email || "",
                            avatar: (session.user as any)?.image || "",
                          });
                        }}
                      >
                        <X className="h-4 w-4 mr-2" />
                        إلغاء
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <h1 className="text-3xl font-bold mb-2">
                        {userData.name || "مستخدم"}
                      </h1>
                      <div className="flex items-center justify-center md:justify-end gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{userData.email}</span>
                      </div>
                    </div>
                    <Button onClick={() => setIsEditing(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      تعديل الملف الشخصي
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="orders">الطلبات</TabsTrigger>
            <TabsTrigger value="wishlist">قائمة الأمنيات</TabsTrigger>
            <TabsTrigger value="reading">سجل القراءة</TabsTrigger>
            <TabsTrigger value="points">النقاط</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            <UserOrders />
          </TabsContent>

          <TabsContent value="wishlist" className="mt-6">
            <UserWishlist />
          </TabsContent>

          <TabsContent value="reading" className="mt-6">
            <ReadingHistory />
          </TabsContent>

          <TabsContent value="points" className="mt-6">
            <PointsHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

