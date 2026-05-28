import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { provideRouter } from '@angular/router';
import { CsvExportService } from './core/services/csv-export.service';
import { vi } from 'vitest';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render shell title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('STFC POC');
  });

  it('should trigger csv export from header button', () => {
    const exportService = TestBed.inject(CsvExportService);
    const exportSpy = vi.spyOn(exportService, 'downloadAllCsv').mockImplementation(() => {});
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.export-button') as HTMLButtonElement;
    button.click();

    expect(exportSpy).toHaveBeenCalledTimes(1);
    exportSpy.mockRestore();
  });
});
