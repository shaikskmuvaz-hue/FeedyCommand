import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="text-center">
        <AlertCircle className="h-12 w-12 text-stone-300 mx-auto mb-4" />
        <h1 className="text-xl font-semibold text-stone-900">Page not found</h1>
        <p className="text-sm text-stone-500 mt-2 mb-6">The page you are looking for does not exist.</p>
        <Link href="/">
          <Button className="rounded-lg bg-[#E05A30] hover:bg-[#c94e27] text-white">Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
