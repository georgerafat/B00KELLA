import {
  BookOpen,
  Facebook,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 mt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* About */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-6">
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Bookella
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              متجرك الموثوق لأفضل الكتب في جميع المجالات. نوفر لك تجربة قراءة استثنائية.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+201508168771</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>info@bookella.com</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>مصر</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-6">روابط سريعة</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link 
                  href="/books" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  جميع الكتب
                </Link>
              </li>
              <li>
                <Link 
                  href="/categories" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  الفئات
                </Link>
              </li>
              <li>
                <Link 
                  href="/bestsellers" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  الأكثر مبيعاً
                </Link>
              </li>
              <li>
                <Link 
                  href="/about" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-lg mb-6">الدعم</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link 
                  href="/help" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  مركز المساعدة
                </Link>
              </li>
              <li>
                <Link 
                  href="/contact" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  تواصل معنا
                </Link>
              </li>
              <li>
                <Link 
                  href="/faq" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link 
                  href="/privacy" 
                  className="text-muted-foreground hover:text-primary transition-colors duration-300 inline-block"
                >
                  سياسة الخصوصية
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-6">النشرة البريدية</h3>
            <p className="text-sm text-muted-foreground mb-4">
              اشترك للحصول على أحدث العروض والكتب الجديدة
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-semibold">
                اشترك
              </button>
            </div>
          </div>
        </div>

        {/* Social Media & Copyright */}
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex space-x-4">
            <a
              href="https://facebook.com/bookella"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors duration-300 hover:scale-110 transform"
              aria-label="Facebook"
            >
              <Facebook className="h-6 w-6" />
            </a>
            <a
              href="https://wa.me/201508168771"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-green-600 transition-colors duration-300 hover:scale-110 transform"
              aria-label="WhatsApp"
            >
              <MessageCircle className="h-6 w-6" />
            </a>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()} Bookella. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}

