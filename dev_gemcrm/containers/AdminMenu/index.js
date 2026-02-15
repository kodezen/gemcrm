import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { __ } from '@wordpress/i18n';
import {
	route_path,
	toplevel_menu_icon_url,
	// toplevel_menu_title,
	// is_pro,
	is_pro_active,
	plugin_root_url,
} from '@Utils/helper';
import { useSelector } from 'react-redux';
import { LiaAngleRightSolid } from "react-icons/lia";
import MenuItem from './MenuItem';
import { Icon } from '@chakra-ui/react';

function useQuery() {
	const { search } = useLocation();

	return React.useMemo(() => new URLSearchParams(search), [search]);
}
const AdminMenu = () => {
	const adminmenu = useSelector((state) => state.adminmenu.data);
	const location = useQuery();
	const page = location.get('page');
	const path = location.get('path');
	useEffect(() => {
		document.title = adminmenu[page]?.title + ' - ' + 'GemCRM';
		// toplevel_menu_title;
	}, [page]);

	return (
		<React.Fragment>
			<Link
				to={`${route_path}admin.php?page=gemcrm`}
				className="wp-has-submenu wp-has-current-submenu wp-menu-open menu-top toplevel_page_gemcrm menu-top-last"
				aria-haspopup="false"
			>
				<div className="wp-menu-arrow">
					<div></div>
				</div>
				<div
					className="wp-menu-image svg"
					style={{
						backgroundImage: `url('${plugin_root_url}/assets/images/toplavel_menu.svg')`,
					}}
					aria-hidden="true"
				>
					<br />
				</div>
				<div className="wp-menu-name">
					{/* {toplevel_menu_title} */}
					GemCRM
					</div>
			</Link>
			<ul className="wp-submenu wp-submenu-wrap">
				<li className="wp-submenu-head" aria-hidden="true">
					{/* {toplevel_menu_title} */}
					GemCRM
				</li>
				{Object.entries(adminmenu).map(([key, item], index) => {
					if (['gemcrm-get-pro', 'gemcrm-license'].includes(key)) {
						return null;
					}
					const menuItemClassName =
						index === 0 ? 'wp-first-item ' : '';
					return (
						<MenuItem
							className={
								page === key
									? menuItemClassName + 'current'
									: menuItemClassName
							}
							key={index}
							parent={key}
							currentPath={path}
							subMenuItems={item.sub_items}
						>
							<Link to={`${route_path}admin.php?page=${key}`}>
								{item.title}
								{item?.sub_items && (
									<Icon className='gemcrm-icon gemcrm-icon--angle-right' as={LiaAngleRightSolid} />
								)}
							</Link>
						</MenuItem>
					);
				})}
				<>
					{is_pro_active ? (
						<li
							className={
								page === 'gemcrm-license' ? 'current' : ''
							}
						>
							<a href="admin.php?page=gemcrm-license">
								{__('License', 'gemcrm')}
							</a>
						</li>
					) : (
						<li
							className={
								page === 'gemcrm-get-pro' ? 'current' : ''
							}
						>
							<a href="admin.php?page=gemcrm-get-pro">
								<span className="dashicons dashicons-awards gemcrm-blue-color"></span>{' '}
								{__('Get Pro', 'gemcrm')}
							</a>
						</li>
					)}
				</>
			</ul>
		</React.Fragment>
	);
};

export default AdminMenu;
