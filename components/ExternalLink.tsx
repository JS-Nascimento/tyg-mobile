import { Link } from 'expo-router';
import React from 'react';

type Props = Omit<React.ComponentProps<typeof Link>, 'href'> & { href: string };

export function ExternalLink({ href, ...rest }: Props) {
	return (
		<Link
			href={href}
			target="_blank"
			{...rest}
		/>
	);
}
