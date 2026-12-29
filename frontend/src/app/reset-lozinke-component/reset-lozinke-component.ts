import { Component, inject } from '@angular/core';
import { KorisnikService } from '../services/korisnik-service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reset-lozinke-component',
  imports: [FormsModule],
  templateUrl: './reset-lozinke-component.html',
  styleUrl: './reset-lozinke-component.css',
})
export class ResetLozinkeComponent {
  novaLozinka: string=""
  novaLozinkaPotvrda: string=""
  porukaGreske: string=""
  porukaUspeha: string=""
  greskaLozinka: boolean=false 
  token: string=""

  private korisnikServis=inject(KorisnikService)
  private route=inject(ActivatedRoute)
  private router=inject(Router)

  ngOnInit(): void{
    this.token=this.route.snapshot.queryParams['token']
    if(!this.token){
      this.porukaGreske="Nevazeci pristup"
    }
  }

  resetujGresku(){
    this.greskaLozinka=false;
    this.porukaGreske=""
  }

  promeniLozinku(){
    if(this.novaLozinka.trim()==="" || this.novaLozinkaPotvrda.trim()===""){
      this.porukaGreske="Niste popunili sva polja!"
      this.greskaLozinka=true;
      return
    }

    if(this.novaLozinka!==this.novaLozinkaPotvrda){
      this.porukaGreske="Lozinke se ne poklapaju!"
      this.greskaLozinka=true;
      return;
    }

    this.porukaGreske=""
    this.porukaUspeha=""

    this.korisnikServis.potvrdiReset(this.token, this.novaLozinka).subscribe((odg)=>{
      if(odg){
        this.porukaUspeha="Lozinka je uspesno promenjena."
      }
    },(err)=>{
      this.porukaGreske=err.error?.message || "Greska pri promeni lozinke";
      this.greskaLozinka=true;
    })
  }
}
