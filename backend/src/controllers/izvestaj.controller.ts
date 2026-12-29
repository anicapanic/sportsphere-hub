import express from 'express'
import PDFDocument from 'pdfkit';
import ObjekatModel from '../models/objekat';
import RezervacijaModel from '../models/rezervacija';
import PorudzbinaModel from '../models/porudzbina';

export class IzvestajController{

    popunjenostTerena = (req: express.Request, res: express.Response) => {
        let objekatId = req.body.objekatId;
        let mesec = req.body.mesec; // format "YYYY-MM"

        if(!objekatId || !mesec || !/^\d{4}-\d{2}$/.test(mesec)){
            return res.status(400).json({message: "Nedostaje objekat ili mesec, ili mesec nije u ispravnom formatu"});
        }

        ObjekatModel.findById(objekatId).then((objekat)=>{
            if(!objekat){
                return res.status(404).json({message: "Objekat nije pronadjen"});
            }

            let delovi = objekat.radnoVreme ? objekat.radnoVreme.split('-') : [];
            let radnoOd = delovi.length===2 ? parseInt(delovi[0].split(':')[0]) : NaN;
            let radnoDo = delovi.length===2 ? parseInt(delovi[1].split(':')[0]) : NaN;
            if(isNaN(radnoOd) || isNaN(radnoDo)){
                return res.status(400).json({message: "Objekat nema ispravno definisano radno vreme"});
            }
            let satiPoDanu = radnoDo - radnoOd;

            let delovoMeseca = mesec.split('-').map((x: string)=>parseInt(x));
            let godina = delovoMeseca[0];
            let mesecBroj = delovoMeseca[1];
            let brojDanaUMesecu = new Date(godina, mesecBroj, 0).getDate();
            let ukupnoRaspolozivihSati = satiPoDanu * brojDanaUMesecu;

            RezervacijaModel.find({
                objekat: objekatId,
                datum: {$regex: `^${mesec}`},
                status: {$ne: "otkazana"}
            }).then((rezervacije)=>{

                let satiPoTerenu: {[terenId: string]: number} = {};
                for(let teren of objekat.tereni){
                    satiPoTerenu[teren._id!.toString()] = 0;
                }

                for(let r of rezervacije){
                    let satOd = parseInt(r.vremeOd.split(':')[0]);
                    let satDo = parseInt(r.vremeDo.split(':')[0]);
                    let trajanje = satDo - satOd;
                    let idTerena = r.terenId.toString();
                    if(satiPoTerenu[idTerena]!==undefined){
                        satiPoTerenu[idTerena] += trajanje;
                    }
                }

                let doc = new PDFDocument({margin: 40});
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', `attachment; filename=popunjenost-${mesec}.pdf`);
                doc.pipe(res);

                doc.fontSize(16).text(`Izvestaj o popunjenosti terena - ${objekat.naziv}`, {align: 'center'});
                doc.fontSize(12).text(`Mesec: ${mesec}`, {align: 'center'});
                doc.moveDown(2);

                doc.fontSize(10);
                let yZaglavlje = doc.y;
                doc.text('Naziv terena', 40, yZaglavlje, {width: 150});
                doc.text('Tip', 190, yZaglavlje, {width: 100});
                doc.text('Rezervisano sati', 290, yZaglavlje, {width: 100});
                doc.text('Raspolozivo sati', 390, yZaglavlje, {width: 100});
                doc.text('Popunjenost (%)', 490, yZaglavlje);
                doc.moveDown(0.5);
                doc.moveTo(40, doc.y).lineTo(560, doc.y).stroke();
                doc.moveDown(0.5);

                if(objekat.tereni.length===0){
                    doc.text('Objekat nema definisane terene/hale/dvorane.', 40, doc.y);
                }else{
                    for(let teren of objekat.tereni){
                        let rezervisano = satiPoTerenu[teren._id!.toString()] || 0;
                        let procenat = ukupnoRaspolozivihSati>0 ? ((rezervisano/ukupnoRaspolozivihSati)*100).toFixed(2) : "0.00";

                        let y = doc.y;
                        doc.text(teren.naziv, 40, y, {width: 150});
                        doc.text(teren.tip, 190, y, {width: 100});
                        doc.text(rezervisano.toString(), 290, y, {width: 100});
                        doc.text(ukupnoRaspolozivihSati.toString(), 390, y, {width: 100});
                        doc.text(procenat+"%", 490, y);
                        doc.moveDown(0.8);
                    }
                }

                doc.end();

            }).catch((err)=>{
                console.log("Error on popunjenostTerena find rezervacije", err);
                res.status(500).json({message: "Greska pri generisanju izvestaja"});
            })

        }).catch((err)=>{
            console.log("Error on popunjenostTerena findById", err);
            res.status(500).json({message: "Greska na serveru"});
        })
    }

    prometOpreme = (req: express.Request, res: express.Response) => {
        let mesec = req.body.mesec; // format "YYYY-MM"

        if(!mesec || !/^\d{4}-\d{2}$/.test(mesec)){
            return res.status(400).json({message: "Mesec nije unet ili nije u ispravnom formatu"});
        }

        PorudzbinaModel.find({
            datum: {$regex: `^${mesec}`},
            status: {$ne: "otkazano"}
        }).populate('stavke.oprema').then((porudzbine)=>{

            let podaciPoOpremi: {[naziv: string]: {kolicina: number, promet: number}} = {};

            for(let p of porudzbine){
                for(let stavka of p.stavke){
                    let naziv = (stavka.oprema as any)?.naziv || "Nepoznata oprema";
                    if(!podaciPoOpremi[naziv]){
                        podaciPoOpremi[naziv] = {kolicina: 0, promet: 0};
                    }
                    podaciPoOpremi[naziv].kolicina += stavka.kolicina;
                    podaciPoOpremi[naziv].promet += stavka.kolicina * stavka.cena;
                }
            }

            let doc = new PDFDocument({margin: 40});
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=promet-opreme-${mesec}.pdf`);
            doc.pipe(res);

            doc.fontSize(16).text(`Izvestaj o prometu opreme`, {align: 'center'});
            doc.fontSize(12).text(`Mesec: ${mesec}`, {align: 'center'});
            doc.moveDown(2);

            doc.fontSize(10);
            let yZaglavlje = doc.y;
            doc.text('Naziv opreme', 40, yZaglavlje, {width: 250});
            doc.text('Prodata kolicina', 290, yZaglavlje, {width: 150});
            doc.text('Ukupan promet (din)', 440, yZaglavlje);
            doc.moveDown(0.5);
            doc.moveTo(40, doc.y).lineTo(560, doc.y).stroke();
            doc.moveDown(0.5);

            let ukupanPromet = 0;
            let naziviOpreme = Object.keys(podaciPoOpremi);

            if(naziviOpreme.length===0){
                doc.text('Nema prodate opreme u izabranom mesecu.', 40, doc.y);
            }else{
                for(let naziv of naziviOpreme){
                    let podaci = podaciPoOpremi[naziv];
                    ukupanPromet += podaci.promet;

                    let y = doc.y;
                    doc.text(naziv, 40, y, {width: 250});
                    doc.text(podaci.kolicina.toString(), 290, y, {width: 150});
                    doc.text(podaci.promet.toFixed(2), 440, y);
                    doc.moveDown(0.8);
                }
            }

            doc.moveDown(1);
            doc.moveTo(40, doc.y).lineTo(560, doc.y).stroke();
            doc.moveDown(0.5);
            doc.fontSize(11).text(`Ukupan promet za mesec ${mesec}: ${ukupanPromet.toFixed(2)} din`, 40, doc.y);

            doc.end();

        }).catch((err)=>{
            console.log("Error on prometOpreme find", err);
            res.status(500).json({message: "Greska pri generisanju izvestaja"});
        })
    }
}