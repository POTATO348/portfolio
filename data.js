

window.galleryImgs = [
  'ay1.jpg', 'ay2.jpg', 'ay3.jpg', 'ay4.jpg', 'ay5.jpg',
  'ay6.jpg', 'ay7.jpg', 'ay8.jpg', 'ay9.jpg', 'ay10.jpg'
];

window.irisShots = Array.from(
  { length: 25 },
  (_, index) => `${index + 1}.jpg`
);

window.hrisShots = [
  'hris.jpg',
  ...Array.from({ length: 10 }, (_, index) => `hris${index + 1}.png`)
];