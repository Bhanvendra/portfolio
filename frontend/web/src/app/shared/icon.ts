import { Component, input } from '@angular/core';
import { IconName } from '../core/models/project.model';

@Component({
  selector: 'app-icon',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      style="display:block;flex-shrink:0"
    >
      @switch (name()) {
        @case ('search') {
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        }
        @case ('bolt') {
          <path d="M13 2 4 14h7l-1 8 10-12h-7l1-8z" />
        }
        @case ('north_east') {
          <path d="M7 17 17 7M8 7h9v9" />
        }
        @case ('south') {
          <path d="M12 5v14M6 13l6 6 6-6" />
        }
        @case ('east') {
          <path d="M5 12h14M13 6l6 6-6 6" />
        }
        @case ('west') {
          <path d="M19 12H5M11 6l-6 6 6 6" />
        }
        @case ('content_copy') {
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        }
        @case ('check') {
          <path d="m5 12 5 5L20 7" />
        }
        @case ('check_circle') {
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        }
        @case ('waterfall_chart') {
          <path d="M4 20h16" />
          <path d="M6 14v3M10 9v5M14 6v6M18 4v9" />
        }
        @case ('database') {
          <ellipse cx="12" cy="5.5" rx="7.5" ry="3" />
          <path d="M4.5 5.5v13c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-13" />
          <path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" />
        }
        @case ('hourglass_top') {
          <path d="M6 3h12M6 21h12" />
          <path d="M7 3v3c0 3 5 6 5 6s5-3 5-6V3" />
          <path d="M7 21v-3c0-3 5-6 5-6s5 3 5 6v3" />
          <path d="M9.5 6.5h5" />
        }
        @case ('web') {
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M8 6.5h.01M11 6.5h.01" />
        }
        @case ('dns') {
          <rect x="3" y="4" width="18" height="6.5" rx="1.5" />
          <rect x="3" y="13.5" width="18" height="6.5" rx="1.5" />
          <path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6" />
        }
        @case ('memory') {
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
        }
        @case ('school') {
          <path d="m2 9 10-5 10 5-10 5L2 9z" />
          <path d="M6 11.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5M22 9v6" />
        }
        @case ('terminal') {
          <path d="m5 7 5 5-5 5M12 17h7" />
        }
        @case ('health_and_safety') {
          <path d="M12 2.5 4.5 6v5.5c0 4.9 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.6 7.5-10.5V6L12 2.5z" />
          <path d="M12 8.5v7M8.5 12h7" />
        }
        @case ('ac_unit') {
          <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
        }
        @case ('close') {
          <path d="M18 6 6 18M6 6l12 12" />
        }
        @case ('restart_alt') {
          <path d="M4 12a8 8 0 1 0 2.34-5.66L4 8.7" />
          <path d="M4 4v4.7h4.7" />
        }
        @case ('arrow_forward') {
          <path d="M5 12h14M13 6l6 6-6 6" />
        }
        @case ('filter_list_off') {
          <path d="M3 5h18M6 12h8M10 19h4M3 3l18 18" />
        }
        @case ('code') {
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
        }
        @case ('cloud') {
          <path d="M7 18h10a4.5 4.5 0 0 0 .8-8.92A6 6 0 0 0 6.2 7.5 4 4 0 0 0 7 18z" />
        }
        @case ('monitoring') {
          <path d="M3 12h4l2.5-6 4 12 2.5-6H21" />
        }
        @case ('verified') {
          <path d="M12 3l2.4 1.8 3 .2 1.1 2.8 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-1.1 2.8-3 .2L12 21l-2.4-1.8-3-.2-1.1-2.8-2.4-1.8.9-2.9-.9-2.9 2.4-1.8 1.1-2.8 3-.2L12 3z" />
          <path d="m8.8 12.2 2.2 2.2 4.2-4.4" />
        }
        @case ('mail') {
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        }
        @case ('description') {
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 13h8M8 17h6" />
        }
        @case ('light_mode') {
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        }
        @case ('dark_mode') {
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        }
        @case ('grid_view') {
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<number>(18);
}
