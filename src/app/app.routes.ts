import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: 'officers',
		loadComponent: () =>
			import('./features/officers/officers-page.component').then((m) => m.OfficersPageComponent)
	},
	{
		path: 'ships',
		loadComponent: () => import('./features/ships/ships-page.component').then((m) => m.ShipsPageComponent)
	},
	{
		path: 'build',
		loadComponent: () =>
			import('./features/ship-profile-builder/ship-profile-builder-page.component').then(
				(m) => m.ShipProfileBuilderPageComponent
			)
	},
	{
		path: '',
		pathMatch: 'full',
		redirectTo: 'officers'
	}
];
