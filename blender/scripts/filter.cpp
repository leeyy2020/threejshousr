// Denoise the Cycles texture atlas with the OpenImageDenoise CPU runtime bundled in Blender for macOS.
#include <CoreGraphics/CoreGraphics.h>
#include <ImageIO/ImageIO.h>
#include <vector>
#include <iostream>
#include <algorithm>
using namespace std;
extern "C" {
 void *oidnNewDevice(int);
 void oidnCommitDevice(void*);
 void *oidnNewFilter(void*,const char*);
 void oidnSetSharedFilterImage(void*,const char*,void*,int,size_t,size_t,size_t,size_t,size_t);
 void oidnSetFilterBool(void*,const char*,bool);
 void oidnCommitFilter(void*);
 void oidnExecuteFilter(void*);
 int oidnGetDeviceError(void*,const char**);
}
CFURLRef url(char *name){return CFURLCreateFromFileSystemRepresentation(nullptr,(UInt8*)name,strlen(name),false);}
int main(int argc,char** argv){
 if(argc!=3)return 1;
 auto src=CGImageSourceCreateWithURL(url(argv[1]),nullptr);
 if(!src)return 2;
 auto im=CGImageSourceCreateImageAtIndex(src,0,nullptr);
 size_t w=CGImageGetWidth(im),h=CGImageGetHeight(im);
 vector<unsigned char> rgba(w*h*4);
 vector<float> atlas(w*h*3),out(atlas.size());
 auto cs=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
 auto ctx=CGBitmapContextCreate(rgba.data(),w,h,8,4*w,cs,kCGImageAlphaNoneSkipLast|kCGBitmapByteOrder32Big);
 CGContextDrawImage(ctx,CGRectMake(0,0,w,h),im);
 for(int i=0;i<w*h;i++)for(int j=0;j<3;j++)atlas[i*3+j]=rgba[4*i+j]/255.f;
 auto device=oidnNewDevice(1);
 oidnCommitDevice(device);
 auto filter=oidnNewFilter(device,"RT");
 oidnSetSharedFilterImage(filter,"color",atlas.data(),3,w,h,0,0,0);
 oidnSetSharedFilterImage(filter,"output",out.data(),3,w,h,0,0,0);
 oidnSetFilterBool(filter,"srgb",true);
 oidnCommitFilter(filter);
 oidnExecuteFilter(filter);
 const char* message=nullptr;
 if(oidnGetDeviceError(device,&message)){cerr<<message<<endl;return 3;}
 for(size_t i=0;i<w*h;i++)for(int j=0;j<3;j++)rgba[4*i+j]=clamp(int(out[3*i+j]*255+.5),0,255);
 auto dst=CGImageDestinationCreateWithURL(url(argv[2]),CFSTR("public.png"),1,nullptr);
 CGImageDestinationAddImage(dst,CGBitmapContextCreateImage(ctx),nullptr);
 return CGImageDestinationFinalize(dst)?0:4;
}
