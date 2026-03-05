import prisma from "../config/prismaClient.js"
import { respond } from "../utils/respond.js";
import ContactDTO from "../models/contactDTO.js";

function validateAndNormalize(email, phoneNumber) {
    if(!phoneNumber || !email){
        throw new Error("either amail or phone no is missing");
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        throw new Error("Invalid email format");
    }
    const phoneString = String(phoneNumber);

    return {
        email,
        phoneNumber: phoneString
    };
}
const identifyUser = async(req,res)=>{
    try{
        
        const {phoneNumber,email,} = validateAndNormalize(
            req.body.email,
            req.body.phoneNumber
        )
        
        const contacts = await prisma.contact.findMany({
            where: {
                OR: [
                {phoneNumber},
                {email}
                ]
            }
        })
        if(contacts.length === 0){
            const primaryUser = await prisma.contact.create({
                data:{
                    email,
                    phoneNumber,
                    linkPrecedence:"primary",
                    linkedId: null
                }
            })
            let contact = new ContactDTO(primaryUser.id,[primaryUser.email],[primaryUser.phoneNumber],[]);
            return respond(res,200,contact,"new primary user created")
        }
        
        var primaryIds = new Set()
        // finding all the primary Ids
        for(let c of contacts){
            (c.linkPrecedence == "primary") ? primaryIds.add(c.id) : primaryIds.add(c.linkedId)
        }

        const finalPrimary  = Math.min(...primaryIds)
        const losingPrimary = Math.max(...primaryIds)
       

        // afterb retreving all the primaryIds i am collecting all the contact tree of each primary id
        const allContacts = await prisma.contact.findMany({
            where: {
                OR: [
                    { id: { in: [...primaryIds] } },
                    { linkedId: { in: [...primaryIds] } }
                ]
            }
        })



        var secondaryIds = []
        var emails = new Set();
        var phoneNumbers = new Set();
    

        for(const c of allContacts){
            if(c.linkPrecedence == "secondary") secondaryIds.push(c.id)
            emails.add(c.email)
            phoneNumbers.add(c.phoneNumber)
        }
        const emailExists = emails.has(email)
        const phoneExists = phoneNumbers.has(phoneNumber)

        //creating new contact 
        if (!emailExists || !phoneExists){
            let secondaryUser = await prisma.contact.create({
                data:{
                    email,
                    phoneNumber,
                    linkPrecedence:"secondary",
                    linkedId: finalPrimary
                }
            })

            secondaryIds.push(secondaryUser.id)
            emails.add(email)
            phoneNumbers.add(phoneNumber)
        }


        
        // this is the case where there is a single primary or we are handling a single tree
        if(primaryIds.size == 1){
            let contact = new ContactDTO(finalPrimary,[...emails],[...phoneNumbers],secondaryIds);
            return respond(res,200,contact,(!emailExists || !phoneExists) ? "new secondary user created" : "sending data");
        }
        
        // in this case we are handing two tress so wee need to choose a leader among them
        // letting the first primary id be the leader

        await prisma.$transaction(async (tx) => {
            await tx.contact.update({
                where: { id: losingPrimary},
                data: {
                    linkPrecedence: "secondary",
                    linkedId: finalPrimary
                }
            })

            await tx.contact.updateMany({
                where: { linkedId: losingPrimary },
                data: { linkedId: finalPrimary }
            })
        })
        let contact = new ContactDTO(finalPrimary,[...emails],[...phoneNumbers],[...secondaryIds,losingPrimary]);
        return respond(res,200,contact,"two primaries merged");

        
    }catch(error){

        res.status(500).json({
        success: false,
        message: error.message,
        });
    }
}

export {identifyUser}