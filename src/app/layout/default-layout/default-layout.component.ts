import { ChangeDetectorRef, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgScrollbar } from 'ngx-scrollbar';
import { NgScrollHoverVisibility } from 'ngx-scrollbar/addons';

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
import { AuthUser } from 'src/app/models/auth';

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
    NgScrollbar,
    NgScrollHoverVisibility,
    RouterOutlet,
    RouterLink,
    ShadowOnScrollDirective
  ]
})
export class DefaultLayoutComponent {
  public navItems: CustomNavData[] = [];
  public currentUserName = '';
  private currentUser: AuthUser | null = null;

  constructor(
    private authService: AuthService,
    private changeDetectorRef: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.authService.getUser().subscribe(user => {
      this.currentUser = user;
      this.currentUserName = user.name;
      this.authService.setUserPermissions(user.permissions, user.is_super_admin);
      this.navItems = this.filterNavItems(navItems);
      this.changeDetectorRef.markForCheck();
    });
  }

  private filterNavItems(items: CustomNavData[]): CustomNavData[] {
    const visibleItems = items
      .filter(item => {
        if (!item.permission) {
          return true;
        }

        const user = this.currentUser;
        return user?.is_super_admin || this.authService.hasPermission(item.permission);
      })
      .map(item => {
        const children = item.children ? this.filterNavItems(item.children) : undefined;

        return {
          ...item,
          children
        };
      })
      .filter(item => !item.children || item.children.length > 0);

    return visibleItems.filter((item, index) =>
      !item.title || (visibleItems[index + 1] !== undefined && !visibleItems[index + 1].title)
    );
  }
}
