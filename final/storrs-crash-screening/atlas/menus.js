const menuGroups = {
  "On-campus housing": [
    ["🏘️", "Campus residence areas", "Alumni|East Campus|Hilltop Residence Halls|North Campus|Northwest Quadrangle|South Campus|Towers|West Campus|Husky Village"],
    ["🛏️", "Residence halls & suites", "Whitney Hall|John Buckley Residence Hall|Lester E. Shippee Residence Hall|Brien McMahon Residence Hall|Connecticut Residence Hall|Peter J. Werth Residence Tower|Alan T. Busby Suites|Harry L. Garrigus Suites|Oliver Ellsworth Residence Hall|Nathan Hale Residence Hall|Marcus Holcomb Residence Hall|M.Estella Sprague Residence Hall|Grange East Residence Hall|Elizabeth Hicks Residence Hall|Anna M. Snow Residence Hall|Louisa J. Rosebrooks Residence Hall|Nellie Louise Wilson Residence Hall|James G. Batterson Hall|Charles Goodyear Hall|Benjamin and Rodney Hanks Hall|Samuel W. Russell Hall|Eli Terry Hall|Simeon, Asa, and William Rogers Hall"],
    ["🏡", "Campus apartments", "Hilltop Apartments|Charter Oak Apartments|Northwood Apartments Building 1"]
  ],
  "Off-campus housing": [
    ["🏢", "Off-campus apartments", "The Oaks on The Square|The Standard at Four Corners|Orchard Acres Apartments|Carriage House Townhomes|The Den Hunting Lodge"]
  ],
  "Food & coffee": [
    ["🍽️", "Restaurants", "McDonald's|Blaze Pizza|Chipotle|Five Guys|Gansett Wraps|Domino's|Tokyo Ramen"],
    ["🍱", "Food courts", "Union Street Market"],
    ["☕", "Coffee shops", "Dog Lane Café|Starbucks@1244 Storrs Road|Bookworms"],
    ["🍦", "Desserts", "Insomnia Cookies|UConn Dairy Bar"]
  ],
  "Shopping & groceries": [
    ["🛒", "Grocery stores", "Big Y@141B Storrs Road|Price Chopper"],
    ["🏪", "Convenience stores", "Union Central Exchange C-Store|Eagleville Food Mart"],
    ["🛍️", "Shopping centres", "East Brook Mall"],
    ["📖", "Bookstores", "UConn Bookstore"]
  ],
  "Health & pharmacy": [
    ["💊", "Pharmacies", "CVS Pharmacy@8 Royce Circle|CVS Pharmacy@Middle Turnpike"],
    ["🩺", "Student health", "Hilda May Williams Student Health Services"],
    ["🏥", "Urgent care", "UConn Health Urgent Care"]
  ],
  "Campus & community": [
    ["🏫", "Academic buildings", "Philip E. Austin Building"],
    ["📚", "Libraries", "Homer D. Babbidge Library|Mansfield Public Library"],
    ["🎓", "Student union", "Student Union"],
    ["🤝", "Community centres", "Mansfield Community Center"]
  ],
  "Mail & shipping": [
    ["✉️", "Post offices", "Storrs–Mansfield Post Office"],
    ["📦", "Shipping services", "The UPS Store"]
  ],
  "Sports & outdoors": [
    ["🏋️", "Fitness", "Student Recreation Center"],
    ["🏀", "Basketball venues", "Harry A. Gampel Pavilion"],
    ["🏒", "Ice arenas", "Toscano Family Ice Forum"],
    ["🛶", "Boat launches", "Mansfield Hollow Lake Boat Launch"]
  ],
  "Arts & entertainment": [
    ["🎭", "Performing arts", "Jorgensen Center for the Performing Arts"],
    ["🖼️", "Art museums", "William Benton Museum of Art"],
    ["🎬", "Cinemas", "Mansfield Drive-In Theatre|Mansfield Movieplex 8"]
  ],
  "Transit & parking": [
    ["🚌", "Transit centres", "Nash-Zimmer Transportation Center"],
    ["🅿️", "Parking garages", "North Parking Garage|South Parking Garage|Downtown Storrs Parking Garage"]
  ]
};
const menuAlias = {Alumni:"Alumni residence area",Towers:"Towers residence area","Northwood Apartments Building 1":"Northwood Apartments · Building 1","Northwest Quadrangle":"Northwest residence halls"};
function addApartmentPlaces(){
 // Public property addresses; routing snaps to the local driving network.
 const apartments=[
  ["The Oaks on The Square","12 Royce Circle",41.803887,-72.242626],
  ["The Standard at Four Corners","1725 Storrs Road",41.829749,-72.271310],
  ["Orchard Acres Apartments","89 Cheney Drive",41.804275,-72.261604],
  ["Carriage House Townhomes","20 Carriage House Drive",41.811793,-72.274656],
  ["The Den Hunting Lodge","16 Hunting Heights Drive",41.817265,-72.279063]
 ];
 for(const apartment of apartments){
  const index=places.findIndex(p=>p[0]===apartment[0]);
  if(index<0)places.push(apartment);
  else places[index]=apartment;
 }
}
function buildMenus(){
 addApartmentPlaces();
 for(const key of ['a','b']){
  const menu=$('pick'+key);
  for(const [group, categories] of Object.entries(menuGroups)){
   const section=document.createElement('optgroup');section.label=group;
   for(const [icon, category, entries] of categories){
    for(const entry of entries.split('|')){
     const [name,address]=entry.split('@');
     const index=places.findIndex(p=>p[0]===name&&(!address||p[1]===address));
     if(index<0)throw Error('Missing menu location: '+entry);
     const option=new Option(icon+'  '+(menuAlias[name]||name)+(address?' · '+address:''),index);
     option.setAttribute('aria-label',category+': '+option.text);
     section.append(option);
    }
   }
   menu.append(section);
  }
  menu.onchange=()=>{const p=places[Number(menu.value)];if(menu.value&&p){reset();select(key,p)}};
 }
}
