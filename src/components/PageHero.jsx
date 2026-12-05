// PageHero.jsx - the photo banner at the top of every page
export default function PageHero({ eyebrow, title, text, image, alt }) {
  return (
    <div className="page-hero">
      <img className="page-hero-img" src={image} alt={alt} />
      <div className="page-hero-text">
        <span className="eyebrow-pill">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </div>
  );
}
