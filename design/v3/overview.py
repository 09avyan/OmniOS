from PIL import Image,ImageDraw,ImageFont
import os
D=os.path.dirname(os.path.abspath(__file__))+'/shots/'
names=[('01-home','Ghar'),('03-bill-check','Bill check'),('04-pay','Payment'),('06-bills','Bills'),('09-udhaar','Udhaar'),('11-maal','Maal'),('12-hisaab','Hisaab'),('13-orders','Online orders'),('01-home-dark','Ghar (dark)'),('03-bill-check-dark','Bill check (dark)')]
w,h,g=390,844,24
cols=5;rows=2
W=cols*(w+g)+g;H=rows*(h+g+48)+g
S=Image.new('RGB',(W,H),(226,226,220))
d=ImageDraw.Draw(S)
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
except:f=ImageFont.load_default()
for i,(n,t) in enumerate(names):
    im=Image.open(D+n+'.png').convert('RGB').resize((w,h),Image.LANCZOS)
    x=g+(i%cols)*(w+g);y=g+(i//cols)*(h+g+48)
    d.text((x,y),t,fill=(20,21,23),font=f);S.paste(im,(x,y+40))
S.save(os.path.dirname(D.rstrip('/'))+'/overview.png')
