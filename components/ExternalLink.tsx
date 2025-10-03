import { Link, type Href } from 'expo-router';
import React from 'react';

type Props = Omit<React.ComponentProps<typeof Link>, 'href'> & { href: string };

export function ExternalLink({ href, ...rest }: Props) {
	return (
		<Link
			href={href as unknown as Href}
			target="_blank"
			{...rest}
		/>
	);
}
