export default function LoadingState() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-4 bg-blue-100 rounded w-3/4" />
      <div className="h-4 bg-blue-100 rounded w-1/2" />
      <div className="h-4 bg-blue-100 rounded w-2/3" />
    </div>
  );
}
