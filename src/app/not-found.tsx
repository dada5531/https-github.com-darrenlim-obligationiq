import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-full bg-teal-50 p-4 text-teal-600">
        <FileQuestion className="h-10 w-10" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-navy-500">Not found</h1>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        The page you're looking for doesn't exist in this demo environment.
      </p>
      <Link
        href="/dashboard"
        className="mt-5 rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
