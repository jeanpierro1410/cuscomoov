interface SkeletonCardProps {
  className?: string;
  [key: string]: any;
}

export default function SkeletonCard({ className = 'h-[200px]' }: SkeletonCardProps) {
  return (
    <div className={`bg-[#16181A] border border-[#24272A] rounded-xl p-4 animate-pulse ${className}`}>
      <div className="h-3 w-24 bg-[#24272A] rounded mb-4" />
      <div className="h-6 w-16 bg-[#24272A] rounded mb-3" />
      <div className="h-2 w-full bg-[#24272A] rounded" />
    </div>
  );
}
