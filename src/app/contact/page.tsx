import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import ServiceBookingForm from '@/components/booking/ServiceBookingForm'

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* HERO */}
      <div className="bg-[#111418] text-white py-16 text-center">
        <h1 className="text-4xl font-black mb-4">Contact Us</h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          Have questions or ready to book a service? We are here to help 24/7.
        </p>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* LEFT: Contact Info */}
          <div className="space-y-8">
             <div>
               <h2 className="text-2xl font-bold text-[#111418] mb-6">Get in Touch</h2>
               <p className="text-slate-500 mb-8">
                 Whether you need immediate assistance or just want to inquire about our training programs, our team is ready to assist you.
               </p>
             </div>

             <div className="space-y-6">
               <div className="flex items-start gap-4">
                 <div className="h-12 w-12 bg-blue-50 text-[#137fec] rounded-lg flex items-center justify-center shrink-0">
                   <Phone className="h-6 w-6" />
                 </div>
                 <div>
                   <h3 className="font-bold text-[#111418]">Phone</h3>
                   <p className="text-slate-500">+234 800 BOLDHEART</p>
                   <p className="text-slate-500">+234 800 123 4567</p>
                 </div>
               </div>

               <div className="flex items-start gap-4">
                 <div className="h-12 w-12 bg-blue-50 text-[#137fec] rounded-lg flex items-center justify-center shrink-0">
                   <Mail className="h-6 w-6" />
                 </div>
                 <div>
                   <h3 className="font-bold text-[#111418]">Email</h3>
                   <p className="text-slate-500">care@boldheart.com</p>
                   <p className="text-slate-500">training@boldheart.com</p>
                 </div>
               </div>

               <div className="flex items-start gap-4">
                 <div className="h-12 w-12 bg-blue-50 text-[#137fec] rounded-lg flex items-center justify-center shrink-0">
                   <MapPin className="h-6 w-6" />
                 </div>
                 <div>
                   <h3 className="font-bold text-[#111418]">Office</h3>
                   <p className="text-slate-500">
                     123 Healthcare Avenue,<br/>
                     Lagos, Nigeria
                   </p>
                 </div>
               </div>
             </div>
          </div>

          {/* RIGHT: Booking Form */}
          <div>
            <ServiceBookingForm />
          </div>

        </div>
      </div>
    </div>
  )
}