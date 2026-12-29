import express from 'express'
import KorisnikModel from '../models/korisnik';
import ObjekatModel from '../models/objekat';
import * as jwt from 'jsonwebtoken';
const TAJNI_KLJUC = process.env.JWT_SECRET!;
import bcrypt from 'bcrypt';




export class UserController{
    
    prijava = (req: express.Request, res: express.Response) => {
        let korisnickoIme = req.body.korisnickoIme;
        let lozinka = req.body.lozinka;
        let isAdminRuta = req.body.isAdminRuta;
        let isAdmin=false;

        KorisnikModel.findOne({korisnickoIme: korisnickoIme}).then((k) =>{
            if(k){
                bcrypt.compare(lozinka, k.lozinka).then((odg)=>{
                    if(odg){
                        if(k.tip=="admin"){
                            isAdmin=true;
                        }
                        if(isAdmin===isAdminRuta){
                            const token=jwt.sign({
                                id: k._id, 
                                korisnickoIme: k.korisnickoIme,
                                tip: k.tip
                            },TAJNI_KLJUC);
                            res.json({
                                korisnik: k,
                                token: token
                            })
                        }else{
                            res.status(403).json({message:"Nemate dozvolu za pristup"})
                        }
                    }else{
                        res.status(401).json({message: "Pogresno uneti podaci"})
                    }
                });
            }else{
                res.status(401).json({message:"Pogresno uneti podaci"})
            }
        }).catch((err) => {
            console.log("Error on user login findOne", err);
            res.status(500).json({message:"Greska na serveru"})
        });
    }

    zatraziReset=(req: express.Request, res: express.Response)=>{
        let unetPodatak=req.body.unetPodatak;

        KorisnikModel.findOne({$or: [{korisnickoIme: unetPodatak},
            {mejl: unetPodatak}
        ]
    }).then((k)=>{
        if(k){
            const privremeniToken=jwt.sign({
                id: k._id
            },TAJNI_KLJUC, {expiresIn: '30m'}
            );
            const linkzaReset=`http://localhost:4200/novaLozinka?token=${privremeniToken}`;
            res.json({
                message: "Link uspesno generisan",
                link: linkzaReset
            });
        }else{
            res.status(404).json({message:"Korisnik sa ovim podacima ne postoji" })
        }
    }).catch((err)=>{
        console.log("Error on zatraziReset findOne", err);
        res.status(500).json({message:"Greska na serveru"});
    })
    }

    potvrdiReset=(req: express.Request, res: express.Response)=>{
       let token=req.body.token;
       let novaLozinka=req.body.novaLozinka;

       if(!token){
        return res.status(400).json({message:"Ne postoji token"});
       }

       jwt.verify(token,TAJNI_KLJUC, (err: any, dekodiranToken: any)=>{
            if(err){
                return res.status(401).json({message:"Link je istekao ili je nevazeci"})
            }
            let korisnikId=dekodiranToken.id;

            bcrypt.hash(novaLozinka, 10).then((kriptovanaLozinka)=>{
                 KorisnikModel.findByIdAndUpdate(korisnikId, {lozinka: kriptovanaLozinka}).then((azuriranKorisnik)=>{
                if(azuriranKorisnik){
                    res.json({message: "Lozinka je uspesno promenjena."})
                }else{
                    res.status(404).json({message: "Korisnik nije pronadjen sa datim podacima"})
                }
            }).catch((err)=>{
                console.log("Error on findByAndUpdate", err);
                res.status(500).json({message:"Greska pri unosu u bazu"})
            })
            })
           
       })
    }



    proveriKorisnickoIme=(req: express.Request, res: express.Response)=>{
       let korisnickoIme=req.body.korisnickoIme;

       KorisnikModel.findOne({korisnickoIme: korisnickoIme}).then((k)=>{
        if(k){
            res.json({postoji: true});
        }else{
            res.json({postoji: false})
        }
       }).catch((err)=>{
        console.log("Error on proveriKorisnickoIme findOne", err);
        res.status(500).json({message:"Greska na serveru"});
       })
    }
    
    registracija=(req: express.Request, res: express.Response)=>{
       let regLozinka=req.body.lozinka;
       let profilnaSlika="nekaSlika.png";
       let regTip=req.body.tip;
       let maticniBroj=req.body.maticniBroj;
       const requ=req as any;
       if(requ.file){
        profilnaSlika=requ.file.filename;
       }

       if(regTip==="zaposleni"){
        let nazivObjekta=req.body.nazivObjekta;
        let grad=req.body.grad;
        let adresaSedista=req.body.adresaSedista;
        let pib=req.body.pib;

        ObjekatModel.findOne({pib: pib}).then((objekat)=>{
            if(objekat){
                KorisnikModel.countDocuments({tip:"zaposleni", objekat: objekat._id,
                status: {$ne: "odbijen"}
                }).then((broj)=>{
                if(broj>=2){
                    return res.status(400).json({message: "Nemoguca registracija jer objekat vec ima 2 zaposlena."})
                }
                this.upisiUBazu(req, res, regLozinka, profilnaSlika, objekat._id);
            }).catch((err)=>{
                    console.log("Error count zaposleni", err);
                    res.status(500).json({message: "Greska pri proveri broja radnika u objektu."})
            });
            }else{
                let noviObjekat=new ObjekatModel({
                    naziv: nazivObjekta,
                    grad: grad,
                    adresa: adresaSedista,
                    pib: pib
                });
                noviObjekat.save().then((sacuvanObjekat)=>{
                    this.upisiUBazu(req, res, regLozinka, profilnaSlika, sacuvanObjekat._id)
                }).catch((err)=>{
                    console.log("Error saving objekat", err)
                    res.status(500).json({message: "Greska pri kreiranju objekta."})
                })
            }
        }).catch((err)=>{
                console.log("Error findOne objekat", err);
                res.status(500).json({message: "Greška pri proveri objekta."});
        });
       }else{
            this.upisiUBazu(req, res, regLozinka, profilnaSlika, undefined);
       }
    }

    upisiUBazu=(req: any, res: any, regLozinka: string, profilnaSlika: string, objekatId?: any)=>{
        bcrypt.hash(regLozinka, 10).then((kriptovanaLozinka)=>{
            let sportovi=req.body.sportovi? JSON.parse(req.body.sportovi):[];

            let noviKorisnik=new KorisnikModel({
                ime: req.body.ime,
                prezime: req.body.prezime,
                korisnickoIme: req.body.korisnickoIme,
                lozinka: kriptovanaLozinka,
                mejl: req.body.mejl,
                telefon: req.body.telefon,
                tip: req.body.tip,
                profilnaSlika: profilnaSlika,
                status: "na cekanju",
                sportovi: sportovi,
                maticniBroj: req.body.maticniBroj,
                objekti: objekatId? [objekatId]:[]
            })

            noviKorisnik.save().then((k)=>{
                if(k){
                    res.json({message: "Zahtev za registraciju uspesno sacuvan"})
                }else{
                    res.status(500).json({message: "Greska pri cuvanju zahteva"})
                }
            }).catch((err)=>{
                console.log("Error on save", err)
                res.status(500).json({message: "Greska pri upisu"})
            })
       }).catch((err)=>{
                console.log("Error on hash", err)
                res.status(500).json({message: "Greska pri enkripciji"})
            })
    }
    azurirajProfil=(req: express.Request, res: express.Response)=>{
       let korisnickoIme=req.body.korisnickoIme;
       let ime=req.body.ime;
       let prezime=req.body.prezime;
       let mejl=req.body.mejl;
       let sportovi=req.body.sportovi ? JSON.parse(req.body.sportovi) : [];

       const requ=req as any;

       let izmene: any={
        ime: ime,
        prezime: prezime,
        mejl: mejl,
        sportovi: sportovi
       };
       if(requ.file){
        izmene.profilnaSlika=requ.file.filename;
       }

       KorisnikModel.findOneAndUpdate({korisnickoIme: korisnickoIme}, izmene, {new: true}).then(
        (azuriraniKorisnik)=>{
            if(azuriraniKorisnik){
                res.json(azuriraniKorisnik)
            }else{
                res.status(404).json({message:"Korisnik nije pronadjen"})
            }
        }
       ).catch((err)=>{
        console.log("Error on azurirajProfil findOneAndUpdate", err);
        if(err.code===11000){
            return res.status(400).json({message: "Mejl adresa je vec u upotrebi"})
        }
        res.status(500).json({message: "Greska pri azuriranju profila"});
    })
    }

    dohvatiSveKorisnike=(req: express.Request, res: express.Response)=>{
        KorisnikModel.find({
            tip: {$ne: "admin"}, status: "odobren"
        }).populate("objekti").then((korisnici)=>{
            res.json(korisnici)
        }).catch((err)=>{
                console.log("Error on dohvatiSveKorisnike", err)
                res.status(500).json({message: "Greska na serveru"})
        })
    }
    izmeniKorisnika=(req: express.Request, res: express.Response)=>{
        let korisnickoIme=req.body.korisnickoIme;

        let izmene={
            ime: req.body.ime.trim(),
            prezime: req.body.prezime.trim(),
            mejl: req.body.mejl.trim(),
            telefon: req.body.telefon.trim(),
            sportovi:  Array.isArray(req.body.sportovi) ? req.body.sportovi : []
        }

        KorisnikModel.findOneAndUpdate({korisnickoIme: korisnickoIme},
            izmene, {new: true}
        ).populate("objekti").then((korisnik)=>{
            if(korisnik){
                res.json(korisnik)
            }else{
                res.status(404).json({message:"Korisnik nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on izmeniKorisnika", err)
                if(err.code===11000){
                    return res.status(400).json({message: "Mejl vec u upotrebi"})
                }
                res.status(500).json({
                    message: "Greska pri izmeni korisnika"
                })
        })
    }

    obrisiKorisnika=(req: express.Request, res: express.Response)=>{
        let korisnickoIme=req.body.korisnickoIme;
        KorisnikModel.findOneAndDelete({korisnickoIme: korisnickoIme}).then((k)=>{
            if(k){
                res.json({messsage: "Korisnik obrisan"})
            }else{
                res.status(404).json({message: "Korisnik nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on obrisiKorisnika", err)
                res.status(500).json({message: "Greska pri brisanju korisnika"})
        })
    }


    dohvatiSveZahteve=(req: express.Request, res: express.Response)=>{
        KorisnikModel.find({
            tip: {$ne: "admin"}, status: "na cekanju"
        }).populate("objekti").then((korisnici)=>{
            res.json(korisnici)
        }).catch((err)=>{
                console.log("Error on dohvatiSveZahteve", err)
                res.status(500).json({message: "Greska na serveru"})
        })
    }

    odbijZahtev=(req: express.Request, res: express.Response)=>{
        let korisnickoIme=req.body.korisnickoIme;
        KorisnikModel.findOneAndUpdate({korisnickoIme: korisnickoIme}, {
            $set: {status: "odbijen"}
        }).then((k)=>{
            if(k){
                res.json({messsage: "Zahtev odbijen"})
            }else{
                res.status(404).json({message: "Zahtev nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on odbijZahtev", err)
                res.status(500).json({message: "Greska pri odbijanju zahteva"})
        })
    }

    odobriZahtev=(req: express.Request, res: express.Response)=>{
        let korisnickoIme=req.body.korisnickoIme;
        KorisnikModel.findOneAndUpdate({korisnickoIme: korisnickoIme}, {
            $set: {status: "odobren"}
        }).then((k)=>{
            if(k){
                res.json({messsage: "Zahtev odobren"})
            }else{
                res.status(404).json({message: "Zahtev nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on odobriZahtev", err)
                res.status(500).json({message: "Greska pri odobravanju zahteva"})
        })
    }

}