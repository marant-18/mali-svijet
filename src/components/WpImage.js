import './WpImage.css';

function WpImage({post}){

    const media = post._embedded?.['wp:featuredmedia']?.[0];

    if (!media) return null;
    return (
       <img
  src={media?.source_url}
  alt={media?.alt_text}
  title={media?.title?.rendered}
  className="wp-image-card"
/>
    )
}

export default WpImage;