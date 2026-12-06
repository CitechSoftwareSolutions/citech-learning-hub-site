import Link from "next/link";

interface Props {
  courseId: string;
  /** Kept for the course page; registration no longer needs a website account */
  requiresAccount?: boolean;
  courseTitle: string;
}

export function RegisterButton({ courseId }: Props) {
  return (
    <Link
      href={`/register?id=${encodeURIComponent(courseId)}`}
      className="block w-full text-center py-3 rounded-xl bg-brand-600 text-white font-semibold shadow-sm hover:bg-brand-700 transition-colors"
    >
      Register / Inquire
    </Link>
  );
}
