"use client";

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export function ReferralSection({ user }: { user: any }) {
  const [referralCode, setReferralCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const referrals = user?.referrals || 0;

  useEffect(() => {
    // Generate or fetch referral code
    const generateCode = () => {
      if (user?.email) {
        const code = 'BK' + Math.random().toString(36).substr(2, 6).toUpperCase();
        setReferralCode(code);
      }
    };
    generateCode();
  }, [user]);

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast.success('تم نسخ كود الإحالة');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('فشل نسخ الكود');
    }
  };

  return (
    <div>
      <h3 className="text-2xl font-bold mb-6 dark:text-white">برنامج الإحالة</h3>

      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl p-6 mb-6">
        <div className="text-center">
          <Users className="h-12 w-12 mx-auto mb-4" />
          <h4 className="text-xl font-bold mb-2">أحل أصدقاءك واحصل على نقاط</h4>
          <p className="text-purple-100 mb-4">
            احصل على 100 نقطة لكل صديق يسجل باستخدام كودك
          </p>

          <div className="bg-white bg-opacity-20 rounded-lg p-4 mb-4">
            <p className="text-sm text-purple-100 mb-2">كود الإحالة الخاص بك:</p>
            <div className="flex items-center justify-center gap-2">
              <input
                type="text"
                value={referralCode}
                readOnly
                className="bg-white text-purple-600 px-4 py-2 rounded-lg font-bold text-center w-48"
              />
              <Button
                onClick={copyReferralCode}
                variant="outline"
                className="bg-white text-purple-600 hover:bg-purple-50"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-2xl font-bold">{referrals}</p>
              <p className="text-sm text-purple-100">الأصدقاء المحالون</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-2xl font-bold">{referrals * 100}</p>
              <p className="text-sm text-purple-100">النقاط المكتسبة</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
        <h4 className="font-bold text-lg mb-4 dark:text-white">كيف يعمل برنامج الإحالة؟</h4>
        <div className="space-y-3">
          {[
            'انسخ كود الإحالة الخاص بك',
            'شارك الكود مع أصدقائك',
            'احصل على 100 نقطة عند تسجيلهم',
            'استبدل النقاط بمكافآت حصرية',
          ].map((step, index) => (
            <div key={index} className="flex items-start">
              <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-1">
                {index + 1}
              </div>
              <p className="text-gray-600 dark:text-gray-400">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

