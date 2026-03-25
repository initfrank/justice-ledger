import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import LandingPageComponent from './landing-page.component';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [LandingPageComponent],
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to sign up page', () => {
    component.navigateToSignUp();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/auth/sign-up']);
  });

  it('should navigate to sign in page', () => {
    component.navigateToSignIn();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/auth/sign-in']);
  });
});
