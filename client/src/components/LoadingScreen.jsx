export default function LoadingScreen({ label = 'Loading SimpleQuiz...' }) {
  return (
    <div className="page-loader" role="status">
      <div className="spinner-border text-primary" />
      <span>{label}</span>
    </div>
  );
}
