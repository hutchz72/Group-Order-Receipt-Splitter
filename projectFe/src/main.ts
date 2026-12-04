import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
// import { App } from './app/app';
import { AppComponent } from './app/app.component';

//เป็นจุดที่กำหนดให้เริ่มที่หน้าอะไรก่อน
//bootstrapApplication(App, appConfig)
bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
