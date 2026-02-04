export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-6 text-center text-sm">
      <div className="container mx-auto px-4">
        © {new Date().getFullYear()} Bookella. All rights reserved.
      </div>
    </footer>
  );
}
