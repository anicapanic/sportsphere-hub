import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KorisnikService } from '../services/korisnik-service';

@Component({
  selector: 'app-zaboravljena-lozinka-component',
  imports: [FormsModule],
  templateUrl: './zaboravljena-lozinka-component.html',
  styleUrl: './zaboravljena-lozinka-component.css',
})
export class ZaboravljenaLozinkaComponent {
  unetPodatak: string=""
  porukaGreske: string=""
  porukaUspeha: string=""
  generisaniLink: string=""

  private korisnikService=inject(KorisnikService)

  posaljiZahtev(){
    if(this.unetPodatak.trim()===""){
      this.porukaGreske="Niste uneli podatak";
      this.porukaUspeha="";
      this.generisaniLink="";
      return;
    }
    this.porukaGreske=""
    this.porukaUspeha=""

    this.korisnikService.zatraziReset(this.unetPodatak).subscribe((odg)=>{
      if(odg){
        this.porukaUspeha="Link uspesno generisan"
        this.generisaniLink=odg.link;
      }
    },(err)=>{
      this.porukaGreske=err.error?.message || "Greska pri generisanju linka"
      this.generisaniLink=""
    })
  }
}
