import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';
import { Footer } from './components/footer/footer';
import { SequentialStageComponent } from './three/sequential-stage.component';
import { Theme } from './services/theme';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Navbar, Footer, SequentialStageComponent],
  template: `
    @defer (on idle) {
      <app-sequential-stage />
    }

    <div class="relative min-h-screen z-10 flex flex-col">
      <app-navbar />
      <div class="relative flex-1">
        <router-outlet />
      </div>
      <app-footer />
    </div>
  `,
})
export class App {
  // Ensures Theme initializes immediately on root boot
  readonly theme = inject(Theme);
}
