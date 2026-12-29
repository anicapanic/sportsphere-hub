import express from 'express'
import ObjekatModel from '../models/objekat';
import RezervacijaModel from '../models/rezervacija';
import KorisnikModel from '../models/korisnik';

export class ObjectController{
    pretraga = (req: express.Request, res: express.Response) => {
       
        let filter: any={status: "odobren"};
        if(req.body.naziv){
            filter.naziv={$regex: req.body.naziv, $options: 'i'};
        }
        if(req.body.gradovi && req.body.gradovi.length>0){
            filter.grad={$in: req.body.gradovi};
        }
        if(req.body.sport && req.body.sport!==""){
            filter.sportovi = {
                $in:[req.body.sport]
            };
        }
        if(req.body.tipTerena){
            filter['tereni.tip']=req.body.tipTerena;
        }

        ObjekatModel.find(filter).then((objekti)=>{
            if(!req.body.samoSlobodniDanas){
                return res.json(objekti);
            }
            let danas=new Date().toISOString().split('T')[0]
            const RADNIH_SATI=14;
            let provere=objekti.map((obj)=>{
                let relevantniTereni=req.body.tipTerena?
                obj.tereni.filter((t:any)=>t.tip===req.body.tipTerena):
                obj.tereni;
                if(relevantniTereni.length===0){
                    return Promise.resolve(null)
                }
                let idsTerena=relevantniTereni.map((t:any)=>t._id)

                return RezervacijaModel.countDocuments({
                    objekat: obj._id,
                    terenId: {$in: idsTerena},
                    datum: danas,
                    status: {$ne: "otkazana"}
                }).then((brojRezervacija)=>{
                    let ukupnoSlotova=relevantniTereni.length*RADNIH_SATI;
                    return brojRezervacija<ukupnoSlotova? obj: null
                })
            })
            Promise.all(provere).then((rezultati)=>{
                res.json(rezultati.filter((o)=>o!==null))
            }).catch((err)=>{
                console.log("Error on provera slobodnih termina", err)
                res.status(500).json({message: "Greska pri proveri slobodnih termina"})
            })            
        }).catch((err)=>{
            console.log("Greska pri pretrazi objekata", err);
            res.status(500).json(err);
        })
        
    }

    dohvatiAktivneGradove= (req: express.Request, res: express.Response) => {
        ObjekatModel.find({status: "odobren"}).then((objekti)=>{
            let gradovi: string[]=[];
            objekti.forEach(obj=>{
                if(obj.grad && !gradovi.includes(obj.grad)){
                    gradovi.push(obj.grad);
                }
            })
            res.json(gradovi);
        }).catch((err)=>{
            console.log("Error on dohvatiAktivneGradove", err)
            res.status(500).json({message: "Greska pri dohvatanju aktivnih gradova"})
        })
    }

    osnovneInfo= (req: express.Request, res: express.Response) => {
        let ukupanBroj=0;
        let top3:any[]=[];
        let aktivniGradovi: string[]=[];

        ObjekatModel.countDocuments({status: "odobren"}).then((odgBr)=>{
            ukupanBroj=odgBr;
            ObjekatModel.find({status: "odobren"}).sort({lajkovi: -1}).limit(3).then((odgtop3)=>{
            top3=odgtop3;
            
            ObjekatModel.find({status: "odobren"}).then((sviObjekti)=>{
                sviObjekti.forEach(obj=>{
                    if(obj.grad && !aktivniGradovi.includes(obj.grad)){
                        aktivniGradovi.push(obj.grad);
                    }
                });
                res.json({ukupanBrojObjekata: ukupanBroj, top3Objekti: top3, 
                    aktivniGradovi: aktivniGradovi
                });
            })
            })
        }) .catch(err=>{
                console.log("osnovneInfo greska",err);
                res.status(500).json(err);
            })
        
    
    }   

    dohvatiObjekat= (req: express.Request, res: express.Response) => {
        let id=req.body.id;
        ObjekatModel.findById(id).then((obj)=>{
            if(obj){
                res.json(obj);
            }else{
                res.status(404).json({message:"Objekat nije pronadjen"})
            }
        }).catch((err)=>{
            console.log(err);
            res.status(500).json(err);
        })
        
    }

    postojiObjekat=(req: express.Request, res: express.Response) => {
        let pib=req.body.pib;
        ObjekatModel.findOne({pib: pib}).then((obj)=>{
            if(obj){
                res.json({message: "Postoji"});
            }else{
                res.json({message:"Ne postoji"});
            }
        }).catch((err)=>{
            console.log(err);
            res.status(500).json(err);
        })
        
    }

    dohvatiSveObjekte=(req: express.Request, res: express.Response)=>{
            ObjekatModel.find().then((objekti)=>{
                res.json(objekti)
            }).catch((err)=>{
                    console.log("Error on dohvatiObjekte", err)
                    res.status(500).json({message: "Greska pri dohvatanju objekata"})
            })
    }
    dohvatiZahteve=(req: express.Request, res: express.Response)=>{
            ObjekatModel.find({status: "na cekanju"}).then((objekti)=>{
                res.json(objekti)
            }).catch((err)=>{
                    console.log("Error on dohvatiZahteve", err)
                    res.status(500).json({message: "Greska pri dohvatanju zahteva za obvjekte"})
            })
        }
    
    odbijObjekat=(req: express.Request, res: express.Response)=>{
        let id=req.body.id;
        ObjekatModel.findByIdAndUpdate(id, {
            $set: {status: "odbijen"}
        }).then((obj)=>{
            if(obj){
                res.json({messsage: "Objekat odbijen"})
            }else{
                res.status(404).json({message: "Objekat nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on odbijObjekat", err)
                res.status(500).json({message: "Greska pri odbijanju objekat"})
        })
    }

    odobriObjekat=(req: express.Request, res: express.Response)=>{
        let id=req.body.id;
        ObjekatModel.findByIdAndUpdate(id, {
            $set: {status: "odobren"}
        }).then((obj)=>{
            if(obj){
                res.json({messsage: "Objekat odobren"})
            }else{
                res.status(404).json({message: "Objekat nije pronadjen"})
            }
        }).catch((err)=>{
                console.log("Error on odobriObjekat", err)
                res.status(500).json({message: "Greska pri odobravanju objekat"})
        })
    }

    dodajNovi=(req: express.Request, res: express.Response)=>{
        const requ=req as any;
        let nazivObjekta=req.body.nazivObjekta;
        let grad=req.body.grad;
        let adresaSedista=req.body.adresaSedista;
        let pib=req.body.pib;
        let opis=req.body.opis;
        let cenaRezervacije=req.body.cenaRezervacije;
        let radnoVreme=req.body.radnoVreme;
        let maxBrojNepojavljivanja=req.body.maxBrojNepojavljivanja;
        let korisnickoIme=req.body.korisnickoIme;
        let isForMe=req.body.isForMe==="true";
        let sportovi=req.body.sportovi? JSON.parse(req.body.sportovi):[];
        let tereni=req.body.tereni? JSON.parse(req.body.tereni):[];
        let slikaObjekta="";
        if(requ.file){
            slikaObjekta=requ.file.filename;
        }

       
       
        //provere
        const pibRegex=/^[1-9]\d{8}$/;
        if(!pibRegex.test(pib)){
            return res.status(400).json({message: "PIB nije u dobrom formatu."})
        }
        if(!Array.isArray(tereni) || tereni.length===0){
            return res.status(400).json({message: "Objekat mora imati bar jedan teren/halu/dvoranu."})
        }
        for(let t of tereni){
            if(!t.naziv || !t.tip || !t.kapacitet){
                return res.status(400).json({message:"Svi tereni moraju imati naziv, tip i kapacitet."})
            }
            //provera da ipis nije duzi od 300 karaktera
            if(t.opisOpreme && t.opisOpreme.length>300){
                return res.status(400).json({message: `Opis opreme za teren "${t.naziv}" prelazi 300 karaktera`})
            }
        }
        //provera da su nazivi terena jedinstveni
        let nazivi=tereni.map((t:any)=>t.naziv.trim().toLowerCase());
        if(new Set(nazivi).size!==nazivi.length){
            return res.status(400).json({message: "Nazivi terena moraju biti jedinstveni"})
        }
        
        //-----konacno napravi novi objekat kada smo prosli sve provere-------
        ObjekatModel.findOne({pib: pib}).then((postojeciObjekat)=>{
            if(postojeciObjekat){
                return res.status(400).json({message: "Objekat sa ovim PIB-m vec postoji."})
            }
            let noviObjekat=new ObjekatModel({
                naziv: nazivObjekta,
                grad: grad,
                adresa: adresaSedista,
                pib:  pib,
                opis: opis,
                status:  "na cekanju",
                lajkovi: 0,
                dislajkovi: 0,
                cenaPoSatu: cenaRezervacije,
                radnoVreme: radnoVreme,
                brojDozvoljenihNepojavljivanja: maxBrojNepojavljivanja,
                sportovi: sportovi,
                tereni: tereni,
                slike: [slikaObjekta]
            })
            noviObjekat.save().then((sacuvanObjekat)=>{
                if(isForMe && korisnickoIme){
                    KorisnikModel.findOneAndUpdate(
                        {korisnickoIme: korisnickoIme},
                        {$push: {objekti: sacuvanObjekat._id}}
                    ).then(()=>{
                        res.json({message: "Uspeh"})
                    }).catch((err)=>{
                        console.log("Error on dodajNovi update korisnika",err)
                        res.status(500).json({message:"Objekat je sacuvan, ali je doslo do greske prilikom azurranja vaseg naloga" })
                    })
                }else{
                    res.json({message: "Uspeh"})
                }
            }).catch((err)=>{
                        console.log("Error on dodajNovi findOne pib",err)
                        res.status(500).json({message:"Greska pri proveri PIB-a." })
                    })
        })

    }


    azurirajObjekat=(req: express.Request, res: express.Response)=>{
        const requ=req as any;
        let korisnickoIme=req.body.korisnickoIme;
        let id=req.body.id;

        KorisnikModel.findOne({korisnickoIme: korisnickoIme, objekti: id}).then((kor)=>{
            if(!kor){
                return res.status(400).json({message: "Ne radite u ovom objektu, ne mozete da ga menjate"})
            }
            ObjekatModel.findById(id).then((objekat)=>{
                if(!objekat){
                    return res.status(404).json({message: "Objekat nije pronadjen"})
                }
                //dodavanje novog terena
                if(req.body.teren){
                    let noviTeren=JSON.parse(req.body.teren);
                    let postoji=objekat.tereni.some(t=>t.naziv.toLowerCase()===noviTeren.naziv.toLowerCase())
                    if(postoji){
                        return res.status(400).json({message: "Vec postoji teren sa tim nazivom"})
                    }
                    objekat.tereni.push(noviTeren);
                }
                //dodavanje nove slike
                if(requ.file){
                    objekat.slike.push(requ.file.filename);
                }
                //ako nista nije poslato
                if(!req.body.teren && !requ.file){
                    return res.status(400).json({message: "Nema izmena za cuvanje"})
                }
                objekat.save().then(()=>{
                    res.json({message: "Uspesno azuriran objekat"})
                }).catch((err)=>{
                    console.log(err);
                    res.status(500).json({message: "Greska pri ucitavanju objekta"})
                })
            }).catch((err)=>{
                console.log(err)
                res.status(500).json({message: "Greska pri pronalazenju objekta"})
            })
        }).catch((err)=>{
            console.log(err)
            res.status(500).json({message: "Greska na serveru"})
        })
    }
}