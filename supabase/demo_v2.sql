-- Ejemplos con la ficha completa (vivienda, compañeros, normas) y 8 anuncios nuevos.
-- Fotos libres de Unsplash y Pexels. Todos marcados is_demo: no reciben postulaciones.

UPDATE rooms SET ac_type='individual', has_ac=true, private_bathroom=true, furnished=true, bed_type='matrimonial',
  home_size_m2=110, home_bedrooms=3, home_bathrooms=2, kitchen_type='gas', kitchen_equipped=true,
  roommates=2, roommates_gender='chicas', owner_lives_in=true, visits_allowed=true, couples_allowed=false, age_min=22, age_max=40
  WHERE id='eb70c5db-e2fc-4d16-a312-bb65aeda0b70';
UPDATE rooms SET private_bathroom=false, furnished=true, bed_type='individual', home_size_m2=75, home_bedrooms=3, home_bathrooms=1,
  kitchen_type='gas', kitchen_equipped=true, roommates=2, roommates_gender='mixto', owner_lives_in=false, age_min=18, age_max=28
  WHERE id='f1aea8cb-93a3-4ade-b3fe-683f0ee8578c';
UPDATE rooms SET private_bathroom=true, furnished=true, bed_type='queen', home_size_m2=90, home_bedrooms=2, home_bathrooms=2,
  kitchen_type='electrica', kitchen_equipped=true, roommates=1, roommates_gender='chicos', owner_lives_in=true, age_min=23, age_max=45
  WHERE id='3305f3c6-22d5-4aa2-a30d-35bb42d05753';
UPDATE rooms SET room_type='anexo', ac_type='individual', has_ac=true, private_bathroom=true, furnished=true, bed_type='queen',
  home_size_m2=35, home_bedrooms=1, home_bathrooms=1, kitchen_type='electrica', kitchen_equipped=true, roommates=0,
  owner_lives_in=true, couples_allowed=true, age_min=25
  WHERE id='538c3f46-edc3-4382-968f-2c25cd315e3e';
UPDATE rooms SET bed_type='litera', home_size_m2=70, home_bedrooms=3, home_bathrooms=2, kitchen_type='gas', kitchen_equipped=false,
  roommates=4, roommates_gender='chicos', owner_lives_in=false, visits_allowed=false, age_min=18, age_max=26
  WHERE id='e801af0c-6eaa-4432-bb22-b4e384b4e274';

INSERT INTO rooms (
  title, description, price, currency, location_city, location_zone, latitude, longitude, location_exact,
  room_type, gender_pref, photos, home_photos,
  private_bathroom, furnished, has_washer, has_parking, has_planta, has_agua, has_wifi, has_ac, ac_type,
  accepts_crypto, owner_direct, includes_services, smoking_allowed, pets_allowed, allowed_occupations,
  min_stay_months, deposit_months, advance_months, bed_type, home_size_m2, home_bedrooms, home_bathrooms,
  kitchen_type, kitchen_equipped, roommates, roommates_gender, owner_lives_in, couples_allowed, visits_allowed,
  age_min, age_max, publisher_type, is_demo, is_active, approved, verified
) VALUES
('Anexo independiente en El Cafetal',
 'Anexo en planta baja de una casa familiar, con entrada propia por el lateral. Tiene cuarto, baño y cocinita eléctrica. Zona tranquila, cerca del Boulevard de El Cafetal y con buena salida a la autopista. Hay tanque de agua y planta para la casa.',
 280,'USD','Caracas','El Cafetal',10.4675,-66.8270,false,'anexo','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1659720879195-d5a108231648?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/28368005/pexels-photo-28368005.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 true,true,false,true,true,true,true,false,'ninguno',false,true,false,false,true,'{}',
 6,1,1,'matrimonial',40,1,1,'electrica',true,0,NULL,true,true,true,25,NULL,'particular',true,true,true,false),
('Habitación en San Bernardino, cerca del metro',
 'Cuarto en apartamento amplio de los de antes, techos altos y mucha ventilación. Vivo con mi hija y buscamos una chica tranquila. A 10 minutos caminando del metro Bellas Artes. Cocina a gas, agua todo el día.',
 140,'USD','Caracas','San Bernardino',10.5110,-66.9020,false,'privada','solo_mujeres',
 ARRAY['https://images.unsplash.com/photo-1750271334785-4f6008035021?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/23358286/pexels-photo-23358286.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 false,true,true,false,false,true,true,false,'ninguno',false,true,false,false,false,'{}',
 6,1,1,'individual',120,3,2,'gas',true,2,'chicas',true,false,true,20,45,'particular',true,true,true,false),
('Cuarto para estudiante en Los Chaguaramos, a pasos de la UCV',
 'Habitación con escritorio y buena luz, ideal para estudiar. Somos tres estudiantes (dos de la UCV y uno de la UCAB). Se comparten gastos de internet. Edificio con vigilancia.',
 110,'USD','Caracas','Los Chaguaramos',10.4880,-66.8890,false,'privada','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1634344656611-0773d8dbbe2c?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/19923719/pexels-photo-19923719.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 false,true,true,false,false,true,true,false,'ninguno',false,false,false,false,false,ARRAY['estudiante'],
 6,1,1,'individual',85,4,2,'gas',false,3,'mixto',false,false,true,18,30,'particular',true,true,true,false),
('Cama en habitación compartida cerca de la ULA',
 'Residencia para estudiantes en el centro de Mérida, a pocas cuadras de la ULA. Habitación para dos personas, servicios incluidos (agua, luz, internet). Normas de convivencia claras y área de estudio común.',
 60,'USD','Mérida','Centro',8.5960,-71.1440,false,'compartida','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1680210851458-b7dc5685e06e?w=1200&q=75'],
 ARRAY['https://images.unsplash.com/photo-1768080315797-892a70ce05ee?w=1200&q=75'],
 false,true,true,false,false,true,true,false,'ninguno',false,false,true,false,false,ARRAY['estudiante'],
 6,0,1,'individual',200,8,4,'gas',true,9,'mixto',false,false,false,18,28,'residencia',true,true,true,false),
('Anexo con aire en Tierra Negra',
 'Anexo independiente en el patio de la casa, con su aire acondicionado, baño y cocina eléctrica. Entrada por portón propio. La planta de la casa cubre el anexo. Ideal para profesional que trabaje en la zona norte.',
 220,'USD','Maracaibo','Tierra Negra',10.6760,-71.6230,false,'anexo','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1633836331520-e35c668f1f9d?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/27273951/pexels-photo-27273951.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 true,true,false,true,true,true,true,true,'individual',true,true,false,false,false,ARRAY['trabajador'],
 12,1,1,'matrimonial',35,1,1,'electrica',true,0,NULL,true,true,true,24,NULL,'particular',true,true,true,false),
('Habitación con baño privado en el Este de Barquisimeto',
 'Habitación en casa de familia, con baño propio y aire. Cerca de la avenida Lara y del Sambil. Somos una pareja mayor y buscamos a alguien que trabaje, tranquilo y ordenado.',
 120,'USD','Barquisimeto','Este',10.0730,-69.2900,false,'privada','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1768080315797-892a70ce05ee?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/28368005/pexels-photo-28368005.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 true,true,true,true,false,true,true,true,'individual',false,true,false,false,false,ARRAY['trabajador'],
 6,1,1,'matrimonial',150,4,3,'gas',true,2,'mixto',true,false,true,23,50,'particular',true,true,true,false),
('Cuarto amoblado en El Viñedo',
 'Habitación en apartamento compartido con dos profesionales. Edificio con pozo de agua y planta eléctrica. Cerca de restaurantes y de la avenida Bolívar Norte. Se comparte la cocina y la sala.',
 160,'USD','Valencia','El Viñedo',10.1900,-68.0080,false,'privada','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1586105251261-72a756497a11?w=1200&q=75'],
 ARRAY['https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&q=75'],
 false,true,true,true,true,true,true,true,'central',true,false,false,false,false,'{}',
 6,1,1,'queen',95,3,2,'electrica',true,2,'mixto',false,false,true,22,40,'particular',true,true,true,false),
('Habitación cerca de la playa en Porlamar',
 'Cuarto en apartamento a dos cuadras de la playa Bella Vista. Vivo sola y trabajo desde casa. Busco a alguien tranquilo para mediano plazo. Servicios incluidos.',
 150,'USD','Margarita','Porlamar',10.9570,-63.8500,false,'privada','cualquiera',
 ARRAY['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=75'],
 ARRAY['https://images.pexels.com/photos/27349378/pexels-photo-27349378.jpeg?auto=compress&cs=tinysrgb&w=1200'],
 false,true,true,false,true,true,true,true,'individual',false,true,true,false,true,'{}',
 3,1,1,'matrimonial',80,2,2,'gas',true,1,'chicas',true,false,true,21,45,'particular',true,true,true,false);
