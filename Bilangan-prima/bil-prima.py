# Copyright (c) 2022 Ika Nurfitriani

# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:

# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.

# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.

print('*'*25)
print("MENENTUKAN BILANGAN PRIMA")
print('*'*25)

# Input bilangan
bil = int(input("Masukan bilangan: "))

# Pengecekkan bilangan prima
if bil > 1:
   # mengecek faktor pembagi dengan operasi modulus
   for i in range(2, bil):
       if (bil % i) == 0:
           print(bil,"bukan bilangan Prima")
           print("Karena",bil,"dapat dihasilkan dari",i,"dikalikan",bil//i)
           break
   else:
       print(bil,"merupakan bilangan Prima")
else:
   print("[WARNING] Salah masukan bilangan!")