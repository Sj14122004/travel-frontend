import { Helmet } from "react-helmet-async";

type Props = {
	title: string;
	description: string;
	name: string;
	/** For pages that search engines should not list */
	noIndex?: boolean;
};

const image = `${__SITE_URL__}/social-preview.jpg`;

export default function SEO({ title, description, name, noIndex }: Props) {
	const url = __SITE_URL__ + window.location.pathname;
	return (
		<Helmet>
			{/* Standard metadata tags */}
			<title>{title}</title>
			<meta name="description" content={description} />
			{noIndex && <meta name="robots" content="noindex" />}
			{__SITE_URL__ && !noIndex && <link rel="canonical" href={url} />}
			{/* End standard metadata tags */}
			{/* Facebook tags */}
			<meta property="og:type" content="website" />
			<meta property="og:site_name" content={name} />
			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			{__SITE_URL__ && <meta property="og:url" content={url} />}
			{__SITE_URL__ && <meta property="og:image" content={image} />}
			{/* End Facebook tags */}
			{/* Twitter tags */}
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
			{__SITE_URL__ && <meta name="twitter:image" content={image} />}
			{/* End Twitter tags */}
		</Helmet>
	);
}
