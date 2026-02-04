"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function BookFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [priceRange, setPriceRange] = useState({
    min: searchParams.get("minPrice") || "",
    max: searchParams.get("maxPrice") || "",
  });

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (priceRange.min) params.set("minPrice", priceRange.min);
    else params.delete("minPrice");
    if (priceRange.max) params.set("maxPrice", priceRange.max);
    else params.delete("maxPrice");
    router.push(`/books?${params.toString()}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Price Range</Label>
          <div className="flex gap-2 mt-2">
            <Input
              type="number"
              placeholder="Min"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Max"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
            />
          </div>
        </div>
        <Button onClick={applyFilters} className="w-full">Apply Filters</Button>
      </CardContent>
    </Card>
  );
}

