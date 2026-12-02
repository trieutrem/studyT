(() => {
  'use strict';
  const url='./vendor/xlsx-survey.mjs';
  let library;
  async function download(quarter,label,title,questions,responses,dateText) {
    if(responses.length>1048572) throw Error('Số bài vượt giới hạn của một trang tính Excel.');
    if(!library) library=import(url).catch(error=>{library=null;throw error;});
    const {default:XLSX}=await library;
    const rows=[
      ['KẾT QUẢ KHẢO SÁT SỰ KIỆN'],
      [label+' · '+title+' · '+responses.length+' bài đã nộp'],
      [],
      ['STT','Họ và tên','Mã số sinh viên','Thời gian nộp (giờ Việt Nam)',
        ...questions.map(({prompt},i)=>'Câu '+(i+1)+' · '+prompt)],
      ...responses.map((response,i)=>[i+1,response.name,response.studentCode||'',dateText(response.submittedAt),
        ...questions.map((question,j)=>question.choices[response.answers[j]]??'Không có câu trả lời')])
    ];
    const sheet=XLSX.utils.aoa_to_sheet(rows);
    const last=rows[3].length-1;
    const range=(r1,c1,r2,c2)=>({s:{r:r1,c:c1},e:{r:r2,c:c2}});
    sheet['!merges']=[range(0,0,0,last),range(1,0,1,last)];
    sheet['!autofilter']={ref:XLSX.utils.encode_range(range(3,0,rows.length-1,last))};
    sheet['!cols']=[{wch:8},{wch:31},{wch:20},{wch:29},...questions.map(()=>({wch:48}))];
    const cellStyle=(fill,color,bold=false,size=11)=>({
      fill:{patternType:'solid',fgColor:{rgb:fill}},
      font:{name:'Calibri',sz:size,color:{rgb:color},bold},
      alignment:{vertical:'center',wrapText:true}
    });
    const titleStyle=cellStyle('163853','FFFFFF',true,16);
    const headerStyle=cellStyle('28627F','FFFFFF',true);
    const bodyStyles=[cellStyle('FFFFFF','203247'),cellStyle('EDF4FA','203247')];
    sheet['!rows']=rows.map((values,r)=>({
      hpt:r===0?32:r===1?26:r===2?8:Math.max(26,...values.map((value,c)=>
        13*Math.ceil(String(value).length/(sheet['!cols'][c]?.wch||48))+8))
    }));
    rows.forEach((values,r)=>{
      const styled=r===0||r===3?[...Array(last+1).keys()]:Object.keys(values).map(Number);
      for(const c of styled) {
        const key=XLSX.utils.encode_cell({r,c});
        const cell=sheet[key]??(sheet[key]={t:'s',v:''});
        cell.s=r===0?titleStyle:r===3?headerStyle:bodyStyles[r%2];
      }
    });
    const book=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book,sheet,'Khảo sát');
    const blob=new Blob([XLSX.write(book,{type:'array',bookType:'xlsx',compression:true})],
      {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const href=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=href;
    link.download='Khao-sat-'+quarter+'.xlsx';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(href),30000);
  }
  window.StudyTSurveyExcel={download};
})();
