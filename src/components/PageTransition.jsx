export default function PageTransition({ children, routeKey }) {
  return (
    <div key={routeKey} className="page-transition">
      {children}
    </div>
  )
}

