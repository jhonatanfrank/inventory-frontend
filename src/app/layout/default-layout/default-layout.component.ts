import { ChangeDetectorRef, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgScrollbar } from 'ngx-scrollbar';
import { NgScrollHoverVisibility } from 'ngx-scrollbar/addons';

import { IconDirective } from '@coreui/icons-angular';
import {
  ContainerComponent,
  ShadowOnScrollDirective,
  SidebarBrandComponent,
  SidebarComponent,
  SidebarFooterComponent,
  SidebarHeaderComponent,
  SidebarNavComponent,
  SidebarToggleDirective,
  SidebarTogglerDirective
} from '@coreui/angular';

import { DefaultFooterComponent, DefaultHeaderComponent } from './';
import { CustomNavData, navItems } from './_nav';
import { AuthService } from 'src/app/views/authentication/login/service/auth.service';

function isOverflown(element: HTMLElement) {
  return (
    element.scrollHeight > element.clientHeight ||
    element.scrollWidth > element.clientWidth
  );
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './default-layout.component.html',
  styleUrls: ['./default-layout.component.scss'],
  imports: [
    SidebarComponent,
    SidebarHeaderComponent,
    SidebarBrandComponent,
    SidebarNavComponent,
    SidebarFooterComponent,
    SidebarToggleDirective,
    SidebarTogglerDirective,
    ContainerComponent,
    DefaultFooterComponent,
    DefaultHeaderComponent,
    IconDirective,
    NgScrollbar,
    NgScrollHoverVisibility,
    RouterOutlet,
    RouterLink,
    ShadowOnScrollDirective
  ]
})
export class DefaultLayoutComponent {
  public navItems: CustomNavData[] = [];

  constructor(
    private authService: AuthService,
    private changeDetectorRef: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.authService.getUser().subscribe(user => {
      this.authService.setUserPermissions(user.permissions);
      this.navItems = this.filterNavItems(navItems);
      this.changeDetectorRef.markForCheck();
    });
  }

  private filterNavItems(items: CustomNavData[]): CustomNavData[] {
    return items
      .filter(item => !item.permission || this.authService.hasPermission(item.permission))
      .map(item => {
        const children = item.children ? this.filterNavItems(item.children) : undefined;

        return {
          ...item,
          children
        };
      })
      .filter(item => !item.children || item.children.length > 0);
  }
}
