export default function FeatureCard({ icon: Icon, title, tone }) {
  return (
    <article className={`feature-card feature-card--${tone}`}>
      <Icon className="feature-card__icon" aria-hidden="true" size={28} />
      <h3 className="feature-card__title">{title}</h3>
    </article>
  )
}
